import {
  ALLOWED_INDUSTRIES, ALLOWED_POSITIONS, ALLOWED_TEAM_SIZES, ALLOWED_TIME_SLOTS,
} from '@/lib/lead-options'

/**
 * "Book a demo" lead: validation shared by the modal (instant, localized
 * errors) and POST /api/demo (the authority). The parsed lead is stored as
 * one record in demo.jsonl (see lib/leads.ts).
 */
export type DemoErrorCode =
  | 'name_required' | 'company_required' | 'phone_required'
  | 'email_required' | 'invalid_email' | 'industry_required' | 'invalid_date'

export interface DemoLead {
  lang: 'ka' | 'en'
  full_name: string
  company_name: string
  position: string | null
  phone: string
  email: string
  team_size: string | null
  industry: string | null
  industry_other: string | null
  preferred_date: string | null
  time_slot: string | null
  message: string | null
}

export type DemoParseResult =
  | { ok: true; lead: DemoLead }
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

  return {
    ok: true,
    lead: {
      lang: b.lang === 'ka' ? 'ka' : 'en',
      full_name: rep_name,
      company_name,
      position: pick(b.position, ALLOWED_POSITIONS),
      phone,
      email: rep_email,
      team_size: team,
      industry,
      industry_other,
      preferred_date: preferred_date || null,
      time_slot: time,
      message: message || null,
    },
  }
}
