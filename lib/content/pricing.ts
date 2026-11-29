import type { Lang } from '@/lib/i18n'

/**
 * The ONE pricing record. Every price on the site (hero, compare table,
 * pricing card, FAQ, CRM page, llms.txt, JSON-LD Offer) is rendered from it,
 * so the figure can never disagree between surfaces or languages.
 *
 * Wording rule for copy: "$60 per user per month; all features included;
 * optional add-ons are priced separately". Never say "everything included"
 * next to the add-ons.
 */
export const PRICING = {
  amount: 60,
  /** The currency the price is ADVERTISED in (matches the visible "$60"). */
  currency: 'USD',
  symbol: '$',
  per: 'user-month',
  /** The base plan's included features. */
  included: {
    ka: [
      'ქართული SIP ნომერი',
      'ზარების ულიმიტო ჩაწერა',
      'AI ყველა ტრანსკრიპტზე',
      'საერთო WhatsApp Inbox',
      'Meta ლიდების მიღება',
      'Pipeline · მორგებადი ეტაპები',
      'ზარების შეფასება მენეჯერის მიერ',
      'ანალიტიკა & KPI',
    ],
    en: [
      'Georgian SIP number',
      'Unlimited call recording',
      'AI on every transcript',
      'Shared WhatsApp inbox',
      'Meta lead intake',
      'Pipeline · custom stages',
      'Manager call review',
      'Analytics & KPIs',
    ],
  },
  /** Usage costs bundled into the per-user price (no per-minute or separate AI billing). */
  bundled: {
    ka: ['ტელეფონია', 'ქართული ტრანსკრიფცია', 'AI დამუშავება', 'WhatsApp', 'Meta ლიდების მიღება', 'ყველა API ხარჯი'],
    en: ['Telephony', 'Georgian transcription', 'AI processing', 'WhatsApp', 'Meta lead intake', 'All API costs'],
  },
  /** Optional, separately priced. */
  addOns: {
    ka: ['ქართული B2B ბაზა', 'მორგებული Onboarding', 'Enterprise SLA'],
    en: ['Georgian B2B database', 'Custom onboarding', 'Enterprise SLA'],
  },
  // TODO(CTO): billing currency (USD or GEL). Copy says nothing about it until confirmed.
  billingCurrency: null,
  // TODO(CTO): is $60 the current beta price or the planned price after beta?
  status: null,
} as const satisfies {
  amount: number
  currency: string
  symbol: string
  per: string
  included: Record<Lang, readonly string[]>
  bundled: Record<Lang, readonly string[]>
  addOns: Record<Lang, readonly string[]>
  billingCurrency: null
  status: null
}

/** "$60" */
export function priceAmount(): string {
  return `${PRICING.symbol}${PRICING.amount}`
}

/** ka "$60 / მომხმარებელი / თვე", en "$60 per user per month". */
export function priceText(lang: Lang): string {
  return lang === 'ka' ? `${priceAmount()} / მომხმარებელი / თვე` : `${priceAmount()} per user per month`
}

/** The price plus the included/add-ons rule, for summaries. */
export function priceLine(lang: Lang): string {
  return lang === 'ka'
    ? `${priceText(lang)} · ყველა ფუნქცია შედის; დანამატები ცალკე ფასდება`
    : `${priceText(lang)} · all features included; add-ons priced separately`
}
