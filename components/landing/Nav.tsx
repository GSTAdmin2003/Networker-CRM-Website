import { Lang } from '@/lib/i18n'
import { LangSwitch } from '@/components/site/LangSwitch'
import { LogoMark } from '@/components/site/LogoMark'
import { NavMenu } from '@/components/site/NavMenu'
import { navItems } from '@/lib/nav'

interface Props {
  t: (key: string) => string
  lang: Lang
  onDemoClick: () => void
}

export function Nav({ t, lang, onDemoClick }: Props) {
  const items = navItems(lang, true)
  return (
    <header>
      <nav className="nav" aria-label={t('nav_label')}>
        <div className="wrap nav-inner">
          <div className="nav-left">
            <a href="#top" className="nav-logo">
              <LogoMark className="nav-logo-mark" />
              <span className="nav-logo-name">Networker</span>
            </a>
            <div className="nav-links">
              {items.map((it) => (
                <a key={it.href} href={it.href} className="nav-link">{it.label}</a>
              ))}
            </div>
          </div>
          <div className="nav-right">
            <LangSwitch routeKey="home" lang={lang} />
            <a href="#demo" className="nav-cta" onClick={(e) => { e.preventDefault(); onDemoClick() }}>
              <span className="cta-label">{t('nav_cta')}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
            <NavMenu items={items} label={t('nav_menu')} />
          </div>
        </div>
      </nav>
    </header>
  )
}
