import type { Lang } from '@/lib/i18n'

/**
 * Option lists shared by the lead forms (contact + book-a-demo) and their API
 * routes, so the values the client sends are exactly the ones the server
 * accepts. Labels are index-aligned with the values.
 */
export interface Option { value: string; label: string }

export const ALLOWED_INDUSTRIES = [
  'construction', 'real_estate', 'accounting_finance', 'retail',
  'marketing_advertising', 'wholesale_distribution', 'logistics',
  'it_technology', 'manufacturing', 'healthcare', 'legal', 'other',
] as const
const INDUSTRY_LABELS: Record<Lang, string[]> = {
  en: ['Construction', 'Real Estate', 'Accounting & Finance', 'Retail', 'Marketing & Advertising', 'Wholesale & Distribution', 'Logistics', 'IT & Technology', 'Manufacturing', 'Healthcare', 'Legal', 'Other'],
  ka: ['მშენებლობა', 'უძრავი ქონება', 'ბუღალტერია & ფინანსები', 'საცალო ვაჭრობა', 'მარკეტინგი & რეკლამა', 'საბითუმო & დისტრიბუცია', 'ლოჯისტიკა', 'IT & ტექნოლოგია', 'წარმოება', 'ჯანდაცვა', 'იურიდიული', 'სხვა'],
}

export const ALLOWED_POSITIONS = [
  'founder_owner', 'director', 'sales_manager', 'sales_rep', 'accountant', 'operations', 'other',
] as const
const POSITION_LABELS: Record<Lang, string[]> = {
  en: ['Founder / Owner', 'Director', 'Sales Manager', 'Sales Rep', 'Accountant', 'Operations', 'Other'],
  ka: ['დამფუძნებელი / მფლობელი', 'დირექტორი', 'გაყიდვების მენეჯერი', 'გაყიდვების წარმომადგენელი', 'ბუღალტერი', 'ოპერაციები', 'სხვა'],
}

/** Size of the sales team (people who would use the CRM). */
export const ALLOWED_TEAM_SIZES = ['1-5', '6-10', '11-25', '26-50', '51-100', '100+'] as const
const TEAM_SIZE_LABELS: Record<Lang, string[]> = {
  en: ['1–5 people', '6–10 people', '11–25 people', '26–50 people', '51–100 people', '100+ people'],
  ka: ['1–5 ადამიანი', '6–10 ადამიანი', '11–25 ადამიანი', '26–50 ადამიანი', '51–100 ადამიანი', '100+ ადამიანი'],
}

/** Preferred time of day for the demo call (Tbilisi time). */
export const ALLOWED_TIME_SLOTS = ['morning', 'midday', 'afternoon', 'any'] as const
const TIME_SLOT_LABELS: Record<Lang, string[]> = {
  en: ['Morning (10:00–12:00)', 'Midday (12:00–15:00)', 'Afternoon (15:00–18:00)', 'Any time'],
  ka: ['დილით (10:00–12:00)', 'შუადღით (12:00–15:00)', 'ნაშუადღევს (15:00–18:00)', 'ნებისმიერ დროს'],
}

const zip = (values: readonly string[], labels: string[]): Option[] =>
  values.map((value, i) => ({ value, label: labels[i] }))

export const industryOptions = (lang: Lang) => zip(ALLOWED_INDUSTRIES, INDUSTRY_LABELS[lang])
export const positionOptions = (lang: Lang) => zip(ALLOWED_POSITIONS, POSITION_LABELS[lang])
export const teamSizeOptions = (lang: Lang) => zip(ALLOWED_TEAM_SIZES, TEAM_SIZE_LABELS[lang])
export const timeSlotOptions = (lang: Lang) => zip(ALLOWED_TIME_SLOTS, TIME_SLOT_LABELS[lang])

/** English label of a value (for the stored, human-readable lead summary). */
export function labelEn(kind: 'team' | 'time', value: string): string {
  const [values, labels] = kind === 'team'
    ? [ALLOWED_TEAM_SIZES, TEAM_SIZE_LABELS.en]
    : [ALLOWED_TIME_SLOTS, TIME_SLOT_LABELS.en]
  const i = (values as readonly string[]).indexOf(value)
  return i >= 0 ? labels[i] : value
}
