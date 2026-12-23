'use client'
import { useState, useRef, type FormEvent, type InputHTMLAttributes } from 'react'
import { Lang } from '@/lib/i18n'
import {
  industryOptions, positionOptions, teamSizeOptions, timeSlotOptions, type Option,
} from '@/lib/lead-options'
import { parseDemoLead, type DemoErrorCode } from '@/lib/demo-lead'
import { useDialog } from '@/components/landing/useDialog'

interface Props {
  onClose: () => void
  t: (key: string) => string
  lang: Lang
}

/** Which input to focus for each validation error. */
const ERROR_FIELD: Record<DemoErrorCode, string> = {
  name_required: 'full_name',
  company_required: 'company_name',
  phone_required: 'phone',
  email_required: 'email',
  invalid_email: 'email',
  industry_required: 'industry_other',
  invalid_date: 'preferred_date',
}

const ARROW = (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6"/>
  </svg>
)

/** Local YYYY-MM-DD (the date input's `min`). */
function todayIso(): string {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function DemoModal({ onClose, t, lang }: Props) {
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [loading, setLoading] = useState(false)
  const [selects, setSelects] = useState({ position: '', team_size: '', industry: '', time_slot: '' })
  const panelRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useDialog(panelRef, onClose, () => abortRef.current?.abort())

  // Unknown codes and network failures fall back to the generic error text.
  const errorText = (code?: unknown) => {
    const key = `demo_error_${code}`
    const msg = typeof code === 'string' ? t(key) : key
    return msg === key ? t('demo_error') : msg
  }

  function fail(code: string) {
    setError(errorText(code))
    const field = ERROR_FIELD[code as DemoErrorCode] ?? ''
    setErrorField(field)
    if (field) (formRef.current?.elements.namedItem(field) as HTMLElement | null)?.focus()
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (loading) return
    setError('')
    setErrorField('')
    const form = e.currentTarget
    const value = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? ''
    const payload = {
      full_name: value('full_name'),
      company_name: value('company_name'),
      position: selects.position,
      phone: value('phone'),
      email: value('email'),
      team_size: selects.team_size,
      industry: selects.industry,
      industry_other: value('industry_other'),
      preferred_date: value('preferred_date'),
      time_slot: selects.time_slot,
      message: value('message'),
      lang,
    }
    const check = parseDemoLead(payload)
    if (!check.ok) { fail(check.code); return }

    setLoading(true)
    try {
      abortRef.current = new AbortController()
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortRef.current.signal,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { fail(data.code); return }
      setDone(true)
      // Back to the top of the (shorter) panel and focus it so the success message is seen and announced.
      requestAnimationFrame(() => {
        panelRef.current?.parentElement?.scrollTo({ top: 0 })
        panelRef.current?.focus({ preventScroll: true })
      })
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(t('demo_error'))
    } finally {
      setLoading(false)
    }
  }

  const invalid = (name: string) => (errorField === name ? { 'aria-invalid': true as const, 'aria-describedby': 'demo-error' } : {})

  const select = (name: keyof typeof selects, label: string, options: Option[]) => (
    <label className="demo-field">
      <span className="demo-label">{label}</span>
      <select
        name={name}
        className={`contact-input contact-select${selects[name] ? '' : ' is-empty'}`}
        value={selects[name]}
        onChange={(e) => setSelects((s) => ({ ...s, [name]: e.target.value }))}
      >
        <option value="">{t('demo_select')}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )

  const input = (
    name: string, label: string, required: boolean,
    props: InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <label className="demo-field">
      <span className="demo-label">
        {label}{required && <span className="demo-req" aria-hidden="true"> *</span>}
      </span>
      <input name={name} className="contact-input" maxLength={255} aria-required={required || undefined} {...invalid(name)} {...props} />
    </label>
  )

  return (
    <div
      className="contact-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="contact-panel demo-panel" ref={panelRef} tabIndex={-1}>
        <button className="contact-close" type="button" onClick={onClose} aria-label={t('close_label')}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>

        {done ? (
          <div className="demo-done" role="status" aria-live="polite">
            <div className="demo-done-icon">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </div>
            <h2 className="contact-title" id="demo-title">{t('demo_ok_title')}</h2>
            <p className="contact-sub">{t('demo_ok_body')}</p>
            <ul className="demo-done-steps">
              <li>{t('demo_ok_step_1')}</li>
              <li>{t('demo_ok_step_2')}</li>
              <li>{t('demo_ok_step_3')}</li>
            </ul>
            <button className="contact-submit" type="button" onClick={onClose}>{t('demo_ok_close')}</button>
          </div>
        ) : (
          <>
            <div className="contact-eyebrow">{t('demo_eyebrow')}</div>
            <h2 className="contact-title" id="demo-title">{t('demo_title')}</h2>
            <p className="contact-sub">{t('demo_sub')}</p>
            <form className="demo-form" ref={formRef} onSubmit={handleSubmit} noValidate>
              {input('full_name', t('demo_f_name'), true, { autoComplete: 'name' })}
              {input('company_name', t('demo_f_company'), true, { autoComplete: 'organization' })}
              {select('position', t('demo_f_position'), positionOptions(lang))}
              {select('team_size', t('demo_f_team'), teamSizeOptions(lang))}
              {input('phone', t('demo_f_phone'), true, { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+995 5XX XXX XXX', maxLength: 30 })}
              {input('email', t('demo_f_email'), true, { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'name@company.ge' })}
              {select('industry', t('demo_f_industry'), industryOptions(lang))}
              {selects.industry === 'other'
                ? input('industry_other', t('demo_f_industry_other'), true)
                : <div className="demo-spacer" aria-hidden="true" />}
              {input('preferred_date', t('demo_f_date'), false, { type: 'date', min: todayIso() })}
              {select('time_slot', t('demo_f_time'), timeSlotOptions(lang))}
              <label className="demo-field demo-full">
                <span className="demo-label">{t('demo_f_message')}</span>
                <textarea name="message" className="contact-textarea" maxLength={1000} rows={3} placeholder={t('demo_ph_message')} />
              </label>
              <div className="demo-full">
                {error && <p className="contact-error" id="demo-error" role="alert">{error}</p>}
                <button className="contact-submit" type="submit" disabled={loading} aria-busy={loading}>
                  {loading ? t('demo_sending') : <><span>{t('demo_submit')}</span>{ARROW}</>}
                </button>
                <p className="demo-note">{t('demo_note')}</p>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
