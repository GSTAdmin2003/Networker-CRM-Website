import { Lang } from '@/lib/i18n'
import { LangSwitch } from '@/components/site/LangSwitch'
import { LogoMark } from '@/components/site/LogoMark'

interface Props {
  t: (key: string) => string
  lang: Lang
}

export function Nav({ t, lang }: Props) {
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
              <a href="#solution" className="nav-link">{t('nav_product')}</a>
              <a href="#compare" className="nav-link">{t('nav_compare')}</a>
              <a href="#pricing" className="nav-link">{t('nav_pricing')}</a>
              <a href="#team" className="nav-link">{t('nav_team')}</a>
              <a href="#faq" className="nav-link">{t('nav_faq')}</a>
            </div>
          </div>
          <div className="nav-right">
            <LangSwitch routeKey="home" lang={lang} />
            <a href="#waitlist" className="nav-cta">
              <span className="cta-label">{t('nav_cta')}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
          </div>
        </div>
      </nav>
    </header>
  )
}
