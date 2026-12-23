import type { Lang } from '@/lib/i18n'

/**
 * Product facts reused across surfaces (FAQ, llms.txt, JSON-LD featureList).
 * The site publishes no price: pricing is quoted per team on a demo call
 * (see the "Book a demo" flow), so no figure or currency belongs here.
 */
export const PRODUCT = {
  /** Core platform features. */
  features: {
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
} as const satisfies { features: Record<Lang, readonly string[]> }
