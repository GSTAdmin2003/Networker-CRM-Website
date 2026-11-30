import type { Lang } from '@/lib/i18n'
import { I18N } from '@/lib/i18n'
import { localeHref } from '@/lib/routes'

const SECTIONS = [
  ['solution', 'nav_product'],
  ['compare', 'nav_compare'],
  ['pricing', 'nav_pricing'],
  ['team', 'nav_team'],
  ['faq', 'nav_faq'],
] as const

export interface NavItem {
  href: string
  label: string
}

/**
 * Header links to the landing sections. On the home page (`onHome`) they are
 * plain `#hash` anchors; on every other page they point back to the home-page
 * section of the same language (`/#pricing`, `/en#pricing`).
 */
export function navItems(lang: Lang, onHome: boolean): NavItem[] {
  const t = I18N[lang]
  return SECTIONS.map(([hash, key]) => ({
    href: onHome ? localeHref({ hash }, lang) : localeHref({ to: 'home', hash }, lang),
    label: t[key],
  }))
}
