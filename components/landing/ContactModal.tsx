'use client'
import { useState, useEffect, useRef, FormEvent } from 'react'
import { Lang } from '@/lib/i18n'

const INDUSTRY_VALUES = [
  'construction', 'real_estate', 'accounting_finance', 'retail',
  'marketing_advertising', 'wholesale_distribution', 'logistics',
  'it_technology', 'manufacturing', 'healthcare', 'legal', 'other',
]
const INDUSTRY_LABELS: Record<Lang, string[]> = {
  en: ['Construction', 'Real Estate', 'Accounting & Finance', 'Retail', 'Marketing & Advertising', 'Wholesale & Distribution', 'Logistics', 'IT & Technology', 'Manufacturing', 'Healthcare', 'Legal', 'Other'],
  ka: ['მშენებლობა', 'უძრავი ქონება', 'ბუღალტერია & ფინანსები', 'საცალო ვაჭრობა', 'მარკეტინგი & რეკლამა', 'საბითუმო & დისტრიბუცია', 'ლოჯისტიკა', 'IT & ტექნოლოგია', 'წარმოება', 'ჯანდაცვა', 'იურიდიული', 'სხვა'],
}

const POSITION_VALUES = [
  'founder_owner', 'director', 'sales_manager', 'sales_rep', 'accountant', 'operations', 'other',
]
const POSITION_LABELS: Record<Lang, string[]> = {
  en: ['Founder / Owner', 'Director', 'Sales Manager', 'Sales Rep', 'Accountant', 'Operations', 'Other'],
  ka: ['დამფუძნებელი / მფლობელი', 'დირექტორი', 'გაყიდვების მენეჯერი', 'გაყიდვების წარმომადგენელი', 'ბუღალტერი', 'ოპერაციები', 'სხვა'],
}

const FOCUSABLE =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
// Placeholder colour: 0.55 white gives >= 5.2:1 on the panel (see landing.css).
const PLACEHOLDER_COLOR = 'rgba(255,255,255,0.55)'

interface Props {
  onClose: () => void
  t: (key: string) => string
  lang: Lang
}

export function ContactModal({ onClose, t, lang }: Props) {
  const [phase, setPhase] = useState<'1' | '2'>('1')
  const [contactId, setContactId] = useState('')
  const [industry, setIndustry] = useState('')
  const [repPosition, setRepPosition] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  // Map an API error code to a translated message; unknown codes and network
  // failures fall back to the generic contact_error text.
  const errorText = (code?: unknown) => {
    const key = `contact_error_${code}`
    const msg = typeof code === 'string' ? t(key) : key
    return msg === key ? t('contact_error') : msg
  }
  const panelRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Keep the latest onClose without re-running the mount effect: the parent
  // passes an inline arrow, and re-running would steal focus on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCloseRef.current(); return }
      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      // Trap Tab / Shift+Tab inside the aria-modal dialog.
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0)
      if (focusable.length === 0) { e.preventDefault(); panel.focus(); return }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault(); last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault(); first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      abortRef.current?.abort()
      // Return focus to whatever opened the modal.
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  async function handlePhase1(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const form = e.currentTarget
    const phone = (form.elements.namedItem('phone') as HTMLInputElement).value.trim()
    try {
      abortRef.current = new AbortController()
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, lang }),
        signal: abortRef.current.signal,
      })
      const data = await res.json()
      if (!res.ok) { setError(errorText(data.code)); return }
      setContactId(data.id)
      setPhase('2')
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(t('contact_error'))
    } finally {
      setLoading(false)
    }
  }

  async function handlePhase2(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!contactId) { setError(t('contact_error')); return }
    setError('')
    setLoading(true)
    const form = e.currentTarget
    const getValue = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? ''
    try {
      abortRef.current = new AbortController()
      const res = await fetch('/api/contact', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: contactId,
          company_name: getValue('company_name'),
          company_id:   getValue('company_id'),
          rep_name:     getValue('rep_name'),
          rep_position: repPosition,
          rep_email:    getValue('rep_email'),
          industry,
          industry_other: industry === 'other' ? getValue('industry_other') : '',
        }),
        signal: abortRef.current.signal,
      })
      const data = await res.json()
      if (!res.ok) { setError(errorText(data.code)); return }
      onClose()
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(t('contact_error'))
    } finally {
      setLoading(false)
    }
  }

  const industries = INDUSTRY_VALUES.map((v, i) => ({ value: v, label: INDUSTRY_LABELS[lang][i] }))
  const positions = POSITION_VALUES.map((v, i) => ({ value: v, label: POSITION_LABELS[lang][i] }))

  return (
    <div
      className="contact-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t('contact_title')}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="contact-panel" ref={panelRef} tabIndex={-1}>
        <button className="contact-close" onClick={onClose} aria-label={t('close_label')}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>

        {phase === '1' && (
          <>
            <div className="contact-eyebrow">{t('contact_eyebrow')}</div>
            <h2 className="contact-title">{t('contact_title')}</h2>
            <p className="contact-sub">{t('contact_sub')}</p>
            <form className="contact-form" onSubmit={handlePhase1} noValidate>
              <input
                type="tel" name="phone" required
                className="contact-input"
                placeholder={t('contact_ph_phone')}
                aria-label={t('contact_phone_label')}
                autoComplete="tel"
                maxLength={30}
              />
              {error && <p className="contact-error">{error}</p>}
              <button className="contact-submit" type="submit" disabled={loading}>
                {loading ? '…' : (
                  <>
                    <span>{t('contact_submit')}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6"/>
                    </svg>
                  </>
                )}
              </button>
            </form>
          </>
        )}

        {phase === '2' && (
          <>
            <div className="contact-success" role="status" aria-live="polite">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
              <div>
                <div className="contact-success-title">{t('contact_ok_title')}</div>
                <div className="contact-success-body">{t('contact_ok_body')}</div>
              </div>
            </div>
            <form className="contact-form" onSubmit={handlePhase2} noValidate>
              <input
                type="text" name="rep_name"
                autoComplete="name"
                className="contact-input"
                placeholder={t('contact_ph_rep_name')}
                aria-label={t('contact_ph_rep_name')}
                maxLength={255}
              />
              <select
                name="rep_position"
                aria-label={t('contact_ph_rep_position')}
                className="contact-input contact-select"
                value={repPosition}
                onChange={(e) => setRepPosition(e.target.value)}
                style={{ color: repPosition ? 'white' : PLACEHOLDER_COLOR }}
              >
                <option value="">{t('contact_ph_rep_position')}</option>
                {positions.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <input
                type="email" name="rep_email"
                autoComplete="email"
                className="contact-input"
                placeholder={t('contact_ph_rep_email')}
                aria-label={t('contact_ph_rep_email')}
              />
              <input
                type="text" name="company_name"
                autoComplete="organization"
                className="contact-input"
                placeholder={t('contact_ph_company_name')}
                aria-label={t('contact_ph_company_name')}
                maxLength={255}
              />
              <input
                type="text" name="company_id"
                className="contact-input"
                placeholder={t('contact_ph_company_id')}
                aria-label={t('contact_ph_company_id')}
                maxLength={255}
              />
              <select
                name="industry"
                aria-label={t('contact_ph_industry')}
                className="contact-input contact-select"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                style={{ color: industry ? 'white' : PLACEHOLDER_COLOR }}
              >
                <option value="">{t('contact_ph_industry')}</option>
                {industries.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {industry === 'other' && (
                <input
                  type="text" name="industry_other" required
                  className="contact-input"
                  placeholder={t('contact_ph_industry_other')}
                  aria-label={t('contact_ph_industry_other')}
                  maxLength={255}
                />
              )}
              {error && <p className="contact-error">{error}</p>}
              <button className="contact-submit" type="submit" disabled={loading}>
                {loading ? '…' : (
                  <>
                    <span>{t('contact_submit_details')}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6"/>
                    </svg>
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
