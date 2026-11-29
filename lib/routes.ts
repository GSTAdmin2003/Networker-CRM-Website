import type { Lang } from '@/lib/i18n'
import { SITE_URL } from '@/lib/origin'

/**
 * The single list of public pages. Canonical URLs, hreflang alternates, the
 * sitemap, llms.txt, breadcrumbs, the language switch and the footer links are
 * all derived from it.
 *
 * Adding a page = one entry here + `app/(ka)/<slug>/page.tsx` +
 * `app/(en)/en/<slug>/page.tsx`.
 */
export type RouteKey = 'home' | 'crm' | 'about' | 'privacy' | 'terms'

export interface SiteRoute {
  key: RouteKey
  /** URL path per language. Georgian is unprefixed; English lives under `/en`. */
  path: Record<Lang, string>
  /**
   * Date (YYYY-MM-DD, Asia/Tbilisi) of the last MATERIAL change of that
   * language's page: its visible main text, title or description. Shared
   * chrome, fonts, JSON-LD, CSS and routing don't count. Bump it by hand in the
   * commit that makes the change. Single source for sitemap `<lastmod>`,
   * `WebPage.dateModified` and any visible "last updated" date.
   */
  lastModified: Record<Lang, string>
  changeFrequency: 'weekly' | 'monthly' | 'yearly'
  priority: number
  /** Short page name: llms.txt page list and breadcrumb label. */
  title: Record<Lang, string>
  /** Breadcrumb parent; every sub-page hangs off `home`. */
  parent?: RouteKey
}

export const LANGS: readonly Lang[] = ['ka', 'en']

export const ROUTES: readonly SiteRoute[] = [
  {
    key: 'home',
    path: { ka: '/', en: '/en' },
    lastModified: { ka: '2026-09-29', en: '2026-09-29' },
    changeFrequency: 'weekly',
    priority: 1,
    title: { ka: 'მთავარი', en: 'Home' },
  },
  {
    key: 'crm',
    path: { ka: '/crm-sistema', en: '/en/crm-system' },
    lastModified: { ka: '2026-09-29', en: '2026-09-29' }, // set by T7 (page not served yet)
    changeFrequency: 'monthly',
    priority: 0.9,
    title: { ka: 'CRM სისტემა საქართველოში', en: 'CRM system in Georgia' },
    parent: 'home',
  },
  {
    key: 'about',
    path: { ka: '/about', en: '/en/about' },
    lastModified: { ka: '2026-09-29', en: '2026-09-29' }, // en: set by T4 (page not served yet)
    changeFrequency: 'monthly',
    priority: 0.6,
    title: { ka: 'ჩვენ შესახებ', en: 'About' },
    parent: 'home',
  },
  {
    key: 'privacy',
    path: { ka: '/privacy', en: '/en/privacy' },
    lastModified: { ka: '2026-09-29', en: '2026-09-29' }, // en: set by T4
    changeFrequency: 'yearly',
    priority: 0.3,
    title: { ka: 'კონფიდენციალურობის პოლიტიკა', en: 'Privacy Policy' },
    parent: 'home',
  },
  {
    key: 'terms',
    path: { ka: '/terms', en: '/en/terms' },
    lastModified: { ka: '2026-09-29', en: '2026-09-29' }, // en: set by T4
    changeFrequency: 'yearly',
    priority: 0.3,
    title: { ka: 'წესები და პირობები', en: 'Terms and Conditions' },
    parent: 'home',
  },
]

export function route(key: RouteKey): SiteRoute {
  const r = ROUTES.find((x) => x.key === key)
  if (!r) throw new Error(`unknown route ${key}`)
  return r
}

/** Absolute URL for a path. The home page is the bare origin (no trailing slash), matching its canonical. */
export function absUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`
}

/** Absolute hreflang alternates of a page; `x-default` is the Georgian URL. */
export function hreflang(key: RouteKey): Record<Lang | 'x-default', string> {
  const { path } = route(key)
  return { ka: absUrl(path.ka), en: absUrl(path.en), 'x-default': absUrl(path.ka) }
}

/** An unresolved internal link: another page (optionally a section of it) or a section of the current page. */
export type LocaleLink = { to: RouteKey; hash?: string } | { hash: string }

/**
 * Resolves a link for one language, e.g.
 * `{ to: 'crm' }` → `/crm-sistema` | `/en/crm-system`,
 * `{ to: 'home', hash: 'pricing' }` → `/#pricing` | `/en#pricing`,
 * `{ hash: 'faq' }` → `#faq`.
 */
export function localeHref(link: LocaleLink, lang: Lang): string {
  const hash = link.hash ? `#${link.hash}` : ''
  if (!('to' in link)) return hash
  return `${route(link.to).path[lang]}${hash}`
}
