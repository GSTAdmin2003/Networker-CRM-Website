import Link from 'next/link'
import type { Lang } from '@/lib/i18n'
import { localeHref, type RouteKey } from '@/lib/routes'
import { LangSwitch } from '@/components/site/LangSwitch'
import { LogoMark } from '@/components/site/LogoMark'
import { NavMenu } from '@/components/site/NavMenu'
import { navItems } from '@/lib/nav'

interface Props {
  routeKey: RouteKey
  lang: Lang
  t: (key: string) => string
}

/** Header for every page except home: logo → home of this language, links to the home-page sections, language switch, CTA. */
export function SiteHeader({ routeKey, lang, t }: Props) {
  const items = navItems(lang, false)
  return (
    <header>
      <nav className="nav" aria-label={t('nav_label')}>
        <div className="wrap nav-inner">
          <div className="nav-left">
            <Link href={localeHref({ to: 'home' }, lang)} className="nav-logo">
              <LogoMark className="nav-logo-mark" />
              <span className="nav-logo-name">Networker</span>
            </Link>
            <div className="nav-links">
              {items.map((it) => (
                <Link key={it.href} href={it.href} className="nav-link">{it.label}</Link>
              ))}
            </div>
          </div>
          <div className="nav-right">
            <LangSwitch routeKey={routeKey} lang={lang} />
            <Link href={localeHref({ to: 'home', hash: 'waitlist' }, lang)} className="nav-cta">
              <span className="cta-label">{t('nav_cta')}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
            <NavMenu items={items} label={t('nav_menu')} />
          </div>
        </div>
      </nav>
    </header>
  )
}
