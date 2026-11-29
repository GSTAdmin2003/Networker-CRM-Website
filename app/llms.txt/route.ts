import { I18N, type Lang } from '@/lib/i18n'
import { PRICING, priceLine } from '@/lib/content/pricing'
import { homeFaq } from '@/lib/content/faq'
import { LANGS, ROUTES, absUrl, localeHref } from '@/lib/routes'
import { CONTACT_EMAIL, LEGAL_ID, LEGAL_NAME, LEGAL_NAME_KA, ORG_DESCRIPTION, SITE_NAME } from '@/lib/site'

/**
 * /llms.txt: a Markdown map of the site for AI assistants (entity summary,
 * key facts, every page in both languages, the FAQ). Generated at build time
 * from the same sources as the pages: route registry, pricing record, FAQ.
 * No competitor names and no figures other than the price.
 */
export const dynamic = 'force-static'

const LABELS: Record<Lang, { section: string; facts: string; pages: string; faq: string; f: Record<string, string> }> = {
  ka: {
    section: 'ქართული',
    facts: 'ძირითადი ფაქტები',
    pages: 'გვერდები',
    faq: 'ხშირი კითხვები',
    f: { legal: 'იურიდიული სახელი', id: 'საიდენტიფიკაციო კოდი', location: 'მდებარეობა', email: 'ელფოსტა', languages: 'ენები', status: 'სტატუსი', features: 'ფუნქციები', price: 'ფასი', addOns: 'დანამატები' },
  },
  en: {
    section: 'English',
    facts: 'Key facts',
    pages: 'Pages',
    faq: 'Frequently asked questions',
    f: { legal: 'Legal name', id: 'Registration ID', location: 'Location', email: 'Email', languages: 'Languages', status: 'Status', features: 'Features', price: 'Price', addOns: 'Add-ons' },
  },
}

function section(lang: Lang): string {
  const l = LABELS[lang]
  const faqUrl = absUrl(localeHref({ to: 'home', hash: 'faq' }, lang))
  return [
    `## ${l.section}`,
    '',
    ORG_DESCRIPTION[lang],
    '',
    `### ${l.facts}`,
    '',
    `- ${l.f.legal}: ${LEGAL_NAME_KA} (${LEGAL_NAME})`,
    `- ${l.f.id}: ${LEGAL_ID}`,
    `- ${l.f.location}: ${lang === 'ka' ? 'თბილისი, საქართველო' : 'Tbilisi, Georgia'}`,
    `- ${l.f.email}: ${CONTACT_EMAIL}`,
    `- ${l.f.languages}: ${lang === 'ka' ? 'ქართული, ინგლისური' : 'Georgian, English'}`,
    `- ${l.f.status}: ${I18N[lang].hero_eyebrow}`,
    `- ${l.f.features}: ${PRICING.included[lang].join('; ')}`,
    `- ${l.f.price}: ${priceLine(lang)}`,
    `- ${l.f.addOns}: ${PRICING.addOns[lang].join('; ')}`,
    '',
    `### ${l.pages}`,
    '',
    ...ROUTES.map((r) => `- [${r.title[lang]}](${absUrl(r.path[lang])})`),
    '',
    `### ${l.faq}`,
    '',
    ...homeFaq(lang).map((item) => `- [${item.q}](${faqUrl})`),
    '',
  ].join('\n')
}

export function GET() {
  const body = [
    `# ${SITE_NAME}`,
    '',
    ...LANGS.map((lang) => `> ${ORG_DESCRIPTION[lang]}`),
    '',
    ...LANGS.map(section),
  ].join('\n')
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
