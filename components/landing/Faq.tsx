import type { Lang } from '@/lib/i18n'
import { faqItemId, type FaqItem } from '@/lib/content/faq'
import { localeHref } from '@/lib/routes'

export interface FaqProps {
  id: string
  lang: Lang
  eyebrow?: string
  heading: string
  items: FaqItem[]
}

/**
 * FAQ as native `<details>`: the question is a heading inside `<summary>`, the
 * answer is in the server HTML (crawlable, works without JavaScript). The
 * same items feed the FAQPage JSON-LD of the page.
 */
export function Faq({ id, lang, eyebrow, heading, items }: FaqProps) {
  const headingId = `${id}-title`
  return (
    <section className="faq section" id={id} aria-labelledby={headingId}>
      <div className="wrap-narrow">
        {eyebrow && (
          <div className="section-eyebrow">
            <span className="section-eyebrow-num">06</span>
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 className="section-title" id={headingId}>{heading}</h2>
        <div className="faq-list">
          {items.map((item, i) => (
            <details key={item.q} id={faqItemId(i, id)} className="faq-item">
              <summary>
                <h3>{item.q}</h3>
              </summary>
              <p>
                {item.a}
                {item.link && (
                  <>
                    {' '}
                    <a href={localeHref(item.link, lang)} className="faq-link">{item.link.label} →</a>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
