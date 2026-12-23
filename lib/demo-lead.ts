import {
  ALLOWED_INDUSTRIES, ALLOWED_POSITIONS, ALLOWED_TEAM_SIZES, ALLOWED_TIME_SLOTS, labelEn,
} from '@/lib/lead-options'

/**
 * "Book a demo" lead: validation shared by the modal (instant, localized
 * errors) and POST /api/demo (the authority).
 *
 * Storage: the lead goes into the existing `contact_messages` table, so no
 * migration is needed. Fields with a column use it; the demo-only fields
 * (team size, preferred date/time, message) have no column, so they are
 * written as one readable line into the free-text `company_id` column, which
 * the demo form does not ask for. The line always starts with DEMO_MARKER so
 * demo requests are easy to filter (`company_id like '[Book a demo]%'`).
 */
export const DEMO_MARKER = '[Book a demo]'

export type DemoErrorCode =
  | 'name_required' | 'company_required' | 'phone_required'
  | 'email_required' | 'invalid_email' | 'industry_required' | 'invalid_date'

export interface DemoLeadRow {
  phone: string
  lang: 'ka' | 'en'
  rep_name: string
  rep_email: string
  rep_position: string | null
  company_name: string
  industry: string | null
  industry_other: string | null
  company_id: string
}

export type DemoParseResult =
  | { ok: true; row: DemoLeadRow }
  | { ok: false; code: DemoErrorCode }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MAX_MESSAGE = 1000

const str = (v: unknown, max = 255) => String(v ?? '').trim().slice(0, max)
const pick = (v: unknown, allowed: readonly string[]) => {
  const s = str(v)
  return allowed.includes(s) ? s : null
}

/** A real calendar date from yesterday (time zones) up to one year ahead. */
function isValidDemoDate(value: string, now: Date): boolean {
  if (!DATE_RE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false
  const day = 24 * 60 * 60 * 1000
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return d.getTime() >= today - day && d.getTime() <= today + 366 * day
}

export function parseDemoLead(body: Record<string, unknown> | null, now = new Date()): DemoParseResult {
  const b = body ?? {}
  const rep_name = str(b.full_name)
  const company_name = str(b.company_name)
  const phone = str(b.phone, 31)
  const rep_email = str(b.email).toLowerCase()
  const industry = pick(b.industry, ALLOWED_INDUSTRIES)
  const industry_other = industry === 'other' ? str(b.industry_other) || null : null
  const preferred_date = str(b.preferred_date, 10)
  const team = pick(b.team_size, ALLOWED_TEAM_SIZES)
  const time = pick(b.time_slot, ALLOWED_TIME_SLOTS)
  const message = String(b.message ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_MESSAGE)

  if (!rep_name) return { ok: false, code: 'name_required' }
  if (!company_name) return { ok: false, code: 'company_required' }
  if (phone.length > 30 || (phone.match(/\d/g) ?? []).length < 6) return { ok: false, code: 'phone_required' }
  if (!rep_email) return { ok: false, code: 'email_required' }
  if (!EMAIL_RE.test(rep_email)) return { ok: false, code: 'invalid_email' }
  if (industry === 'other' && !industry_other) return { ok: false, code: 'industry_required' }
  if (preferred_date && !isValidDemoDate(preferred_date, now)) return { ok: false, code: 'invalid_date' }

  const when = [preferred_date, time && labelEn('time', time)].filter(Boolean).join(', ')
  const details = [
    DEMO_MARKER,
    team && `Team size: ${labelEn('team', team)}`,
    when && `Preferred: ${when}`,
    message && `Message: ${message}`,
  ].filter(Boolean).join(' | ')

  return {
    ok: true,
    row: {
      phone,
      lang: b.lang === 'ka' ? 'ka' : 'en',
      rep_name,
      rep_email,
      rep_position: pick(b.position, ALLOWED_POSITIONS),
      company_name,
      industry,
      industry_other,
      company_id: details,
    },
  }
}
