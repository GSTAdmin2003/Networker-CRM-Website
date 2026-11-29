import Link from 'next/link'
import type { Lang } from '@/lib/i18n'
import { I18N } from '@/lib/i18n'
import { LANGS, route, type RouteKey } from '@/lib/routes'

const LABEL: Record<Lang, string> = { ka: 'ქარ', en: 'EN' }

/**
 * Language switch as real links to the SAME page in the other language, so
 * crawlers can follow them and users land on the equivalent URL. There is no
 * stored preference and no automatic redirect: the URL alone decides the
 * language.
 */
export function LangSwitch({ routeKey, lang }: { routeKey: RouteKey; lang: Lang }) {
  const r = route(routeKey)
  return (
    <div className="lang-switch" role="group" aria-label={I18N[lang].lang_label}>
      {LANGS.map((l) => (
        <Link
          key={l}
          href={r.path[l]}
          hrefLang={l}
          lang={l}
          className={`lang-btn${l === lang ? ' active' : ''}`}
          aria-current={l === lang ? 'true' : undefined}
        >
          {LABEL[l]}
        </Link>
      ))}
    </div>
  )
}
