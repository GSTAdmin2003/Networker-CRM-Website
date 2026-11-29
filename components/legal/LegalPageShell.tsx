import { makeT, type Lang } from '@/lib/i18n'
import type { LegalPage } from '@/lib/legal-content'
import type { RouteKey } from '@/lib/routes'
import { Footer } from '@/components/landing/Footer'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SkipLink } from '@/components/site/SkipLink'

interface Props {
  routeKey: RouteKey
  lang: Lang
  page: LegalPage
}

/**
 * Shell of the About / Privacy / Terms pages. Server-rendered in the language
 * of its URL (`/about` = Georgian, `/en/about` = English); the language switch
 * links to the other URL. There is no in-page toggle: that hid the English
 * text from crawlers and made hreflang impossible.
 */
export function LegalPageShell({ routeKey, lang, page }: Props) {
  const t = makeT(lang)
  return (
    <>
      <SkipLink label={t('skip_link')} />
      <SiteHeader routeKey={routeKey} lang={lang} t={t} />

      <main id="main" className="wrap-narrow" style={{ padding: '64px 32px 96px' }}>
        <p className="text-teal-600 text-sm font-semibold tracking-wide uppercase mb-3">{page.eyebrow}</p>
        <h1 className="text-navy-950 text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-head)' }}>
          {page.title}
        </h1>
        {page.updated && <p className="text-ink-500 text-sm mb-8">{page.updated}</p>}
        <p className="text-ink-700 text-lg leading-relaxed mb-10">{page.intro}</p>

        <div className="flex flex-col gap-9">
          {page.sections.map((section, i) => (
            <section key={i}>
              <h2 className="text-navy-900 text-xl font-semibold mb-3">{section.heading}</h2>
              <div className="flex flex-col gap-3">
                {section.body.map((paragraph, j) => (
                  <p key={j} className="text-ink-700 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <Footer t={t} lang={lang} />
    </>
  )
}
