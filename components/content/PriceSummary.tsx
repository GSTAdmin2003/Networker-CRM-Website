import type { Lang } from '@/lib/i18n'
import { PRICING, priceText } from '@/lib/content/pricing'

const LABELS: Record<Lang, { included: string; bundled: string; addOns: string }> = {
  ka: { included: 'ძირითად გეგმაში შედის:', bundled: 'ფასში გათვალისწინებულია:', addOns: 'დანამატები (ცალკე ფასდება):' },
  en: { included: 'The base plan includes:', bundled: 'Bundled into the price:', addOns: 'Add-ons (priced separately):' },
}

/** The price block, rendered only from the pricing record. */
export function PriceSummary({ lang }: { lang: Lang }) {
  const l = LABELS[lang]
  return (
    <div className="price-summary">
      <p className="price-summary-amount">{priceText(lang)}</p>
      <p className="price-summary-label">{l.included}</p>
      <ul>
        {PRICING.included[lang].map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p><strong>{l.bundled}</strong> {PRICING.bundled[lang].join(', ')}.</p>
      <p><strong>{l.addOns}</strong> {PRICING.addOns[lang].join(', ')}.</p>
    </div>
  )
}
