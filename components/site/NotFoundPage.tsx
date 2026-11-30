import Link from 'next/link'
import { makeT, type Lang } from '@/lib/i18n'
import { localeHref } from '@/lib/routes'
import { Footer } from '@/components/landing/Footer'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SkipLink } from '@/components/site/SkipLink'

/**
 * Branded 404 body in the language of the URL (`/x` = Georgian, `/en/x` =
 * English): site header, message, link back to that language's home, footer.
 * Rendered by `app/global-not-found.tsx`.
 */
export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = makeT(lang)
  return (
    <>
      <SkipLink label={t('skip_link')} />
      <SiteHeader routeKey="home" lang={lang} t={t} />

      <main id="main" className="wrap-narrow" style={{ padding: '96px 32px 128px', textAlign: 'center' }}>
        <p className="text-teal-600 text-sm font-semibold tracking-wide uppercase mb-3">404</p>
        <h1 className="text-navy-950 text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'var(--ff-head)' }}>
          {t('nf_title')}
        </h1>
        <p className="text-ink-700 text-lg leading-relaxed mb-10">{t('nf_text')}</p>
        <Link href={localeHref({ to: 'home' }, lang)} className="btn btn-primary">
          {t('nf_home')}
        </Link>
      </main>

      <Footer t={t} lang={lang} />
    </>
  )
}

/** `<title>` of the 404 page per language. */
export const NOT_FOUND_TITLE: Record<Lang, string> = {
  ka: 'გვერდი ვერ მოიძებნა — Networker CRM',
  en: 'Page not found — Networker CRM',
}
