import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, truncate } from '@/lib/site'
import { baseGraph } from '@/lib/schema'
import { LegalPageShell } from '@/components/legal/LegalPageShell'
import { ABOUT_CONTENT } from '@/lib/legal-content'

// English twin of `/about`; the two pages declare each other via hreflang.
const META = {
  key: 'about',
  lang: 'en',
  title: `${ABOUT_CONTENT.en.title} — Networker CRM`,
  description: truncate(ABOUT_CONTENT.en.intro),
} as const
export const metadata: Metadata = pageMetadata(META)

export default function EnglishAboutPage() {
  return (
    <>
      <JsonLd graph={baseGraph(META.key, META.lang, META.title)} />
      <LegalPageShell routeKey={META.key} lang={META.lang} page={ABOUT_CONTENT.en} />
    </>
  )
}
