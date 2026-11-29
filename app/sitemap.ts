import type { MetadataRoute } from 'next'
import { LANGS, ROUTES, absUrl, hreflang } from '@/lib/routes'

/**
 * One entry per page per language, generated from the route registry. Every
 * entry lists the full set of language alternates (ka / en / x-default), so
 * search engines see each pair from both sides.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((r) =>
    LANGS.map((lang) => ({
      url: absUrl(r.path[lang]),
      lastModified: r.lastModified[lang],
      changeFrequency: r.changeFrequency,
      priority: lang === 'ka' ? r.priority : Math.round(r.priority * 0.9 * 10) / 10,
      alternates: { languages: hreflang(r.key) },
    })),
  )
}
