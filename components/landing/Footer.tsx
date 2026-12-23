import Link from 'next/link'
import type { Lang } from '@/lib/i18n'
import { localeHref, route } from '@/lib/routes'
import { CONTACT_EMAIL } from '@/lib/site'
import { LogoMark } from '@/components/site/LogoMark'

interface Props {
  t: (key: string) => string
  lang: Lang
  /**
   * When given (home page), the Contact link opens the contact form instead of
   * the mail client. Without it (every other page) it stays a plain `mailto:`
   * link, so it always has a real URL for crawlers and no-JS visitors.
   */
  onContactClick?: () => void
  /** When given (home page), "Book a demo" opens the demo form. */
  onDemoClick?: () => void
}

export function Footer({ t, lang, onContactClick, onDemoClick }: Props) {
  const home = (hash: string) => localeHref({ to: 'home', hash }, lang)
  return (
    <footer>
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <LogoMark size={22} />
          <div>
            <div className="footer-brand-name">Networker</div>
            <div className="footer-brand-sub" dangerouslySetInnerHTML={{ __html: t('footer_tagline') }} />
          </div>
        </div>
        <div className="footer-meta">
          <a href={home('solution')} dangerouslySetInnerHTML={{ __html: t('nav_product') }} />
          <a href={home('team')} dangerouslySetInnerHTML={{ __html: t('nav_team') }} />
          <a
            href={home('demo')}
            onClick={onDemoClick ? (e) => { e.preventDefault(); onDemoClick() } : undefined}
            dangerouslySetInnerHTML={{ __html: t('nav_cta') }}
          />
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            onClick={onContactClick ? (e) => { e.preventDefault(); onContactClick() } : undefined}
            dangerouslySetInnerHTML={{ __html: t('footer_contact') }}
          />
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500 mt-4">
        <Link href={route('about').path[lang]} className="hover:text-navy-900" dangerouslySetInnerHTML={{ __html: t('footer_about') }} />
        <Link href={route('privacy').path[lang]} className="hover:text-navy-900" dangerouslySetInnerHTML={{ __html: t('footer_privacy') }} />
        <Link href={route('terms').path[lang]} className="hover:text-navy-900" dangerouslySetInnerHTML={{ __html: t('footer_terms') }} />
      </div>
      <div className="wrap footer-copy" dangerouslySetInnerHTML={{ __html: t('footer_copy') }} />
    </footer>
  )
}
