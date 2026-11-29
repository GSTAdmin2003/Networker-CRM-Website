import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, truncate } from '@/lib/site'
import { baseGraph } from '@/lib/schema'
import { LegalPageShell } from '@/components/legal/LegalPageShell'
import { TERMS_CONTENT } from '@/lib/legal-content'

// English twin of `/terms`; the two pages declare each other via hreflang.
const META = {
  key: 'terms',
  lang: 'en',
  title: `${TERMS_CONTENT.en.title} — Networker CRM`,
  description: truncate(TERMS_CONTENT.en.intro),
} as const
export const metadata: Metadata = pageMetadata(META)

export default function EnglishTermsPage() {
  return (
    <>
      <JsonLd graph={baseGraph(META.key, META.lang, META.title)} />
      <LegalPageShell routeKey={META.key} lang={META.lang} page={TERMS_CONTENT.en} />
    </>
  )
}
