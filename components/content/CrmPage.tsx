import { makeT, type Lang } from '@/lib/i18n'
import { CRM_PAGE } from '@/lib/content/crm-page'
import { localeHref, route } from '@/lib/routes'
import { Faq } from '@/components/landing/Faq'
import { Footer } from '@/components/landing/Footer'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SkipLink } from '@/components/site/SkipLink'
import { PriceSummary } from '@/components/content/PriceSummary'

/**
 * The head-term page (/crm-sistema, /en/crm-system). Block order is fixed:
 * breadcrumb, H1, answer, key takeaways, definitions, criteria, how Networker
 * meets them, criteria table, price, audience, FAQ, CTA, last updated.
 */
export function CrmPage({ lang }: { lang: Lang }) {
  const c = CRM_PAGE[lang]
  const t = makeT(lang)
  const r = route('crm')
  const home = route('home')
  return (
    <>
      <SkipLink label={t('skip_link')} />
      <SiteHeader routeKey="crm" lang={lang} t={t} />
      <main id="main" className="article">
        <div className="wrap-narrow">
        <nav aria-label={c.breadcrumbLabel} className="breadcrumb">
          <ol>
            <li><a href={home.path[lang]}>{home.title[lang]}</a></li>
            <li aria-current="page">{r.title[lang]}</li>
          </ol>
        </nav>

        <h1>{c.h1}</h1>
        <p className="article-answer">{c.answer}</p>

        <div className="article-takeaways">
          <p className="article-takeaways-label">{c.takeawaysLabel}</p>
          <ul>{c.takeaways.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>

        <section aria-labelledby="definitions">
          <h2 id="definitions">{c.definitions.h2}</h2>
          <dl className="article-dl">
            {c.definitions.items.map((d) => (
              <div key={d.term}>
                <dt>{d.term}</dt>
                <dd>{d.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="criteria">
          <h2 id="criteria">{c.criteria.h2}</h2>
          <p>{c.criteria.intro}</p>
          <ul>{c.criteria.items.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section aria-labelledby="how">
          <h2 id="how">{c.how.h2}</h2>
          {c.how.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </section>

        <section aria-labelledby="table">
          <h2 id="table">{c.table.h2}</h2>
          <div className="article-table-wrap" tabIndex={0} role="region" aria-label={c.table.caption}>
            <table className="article-table">
              <caption>{c.table.caption}</caption>
              <thead>
                <tr><th scope="col">{c.table.head[0]}</th><th scope="col">{c.table.head[1]}</th></tr>
              </thead>
              <tbody>
                {c.table.rows.map((row) => (
                  <tr key={row.criterion}><th scope="row">{row.criterion}</th><td>{row.networker}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="price">
          <h2 id="price">{c.priceH2}</h2>
          <PriceSummary lang={lang} />
        </section>

        <section aria-labelledby="audience">
          <h2 id="audience">{c.audience.h2}</h2>
          {c.audience.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </section>
        </div>

        <Faq id="faq" lang={lang} heading={c.faqH2} items={c.faq} />

        <section className="article-cta wrap-narrow">
        <p>{c.cta.text}</p>
        <div className="article-cta-actions">
          <a href={localeHref({ to: 'home', hash: 'waitlist' }, lang)} className="btn btn-primary">{c.cta.label}</a>
          <a href={localeHref({ to: 'home', hash: 'pricing' }, lang)} className="btn btn-secondary">{c.cta.secondary}</a>
        </div>
        <p className="article-updated">
          {c.updatedLabel} <time dateTime={r.lastModified[lang]}>{r.lastModified[lang]}</time>
        </p>
        </section>
      </main>

      <Footer t={t} lang={lang} />
    </>
  )
}
