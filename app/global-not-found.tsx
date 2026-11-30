import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { RootShell } from '@/app/root-shell'
import { NotFoundPage, NOT_FOUND_TITLE } from '@/components/site/NotFoundPage'
import type { Lang } from '@/lib/i18n'
import { LANG_HEADER } from '@/lib/lang-header'

/**
 * Branded 404 for every unmatched URL. The site has two root layouts (`(ka)`
 * and `(en)`), so there is no single layout a plain `not-found.tsx` could use;
 * this file renders its own document via `RootShell` (enabled by
 * `experimental.globalNotFound` in next.config.ts). Georgian by default,
 * English for `/en/...` (tagged by `proxy.ts`).
 */
async function notFoundLang(): Promise<Lang> {
  return (await headers()).get(LANG_HEADER) === 'en' ? 'en' : 'ka'
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: NOT_FOUND_TITLE[await notFoundLang()] }
}

export default async function GlobalNotFound() {
  const lang = await notFoundLang()
  return (
    <RootShell lang={lang}>
      <NotFoundPage lang={lang} />
    </RootShell>
  )
}
