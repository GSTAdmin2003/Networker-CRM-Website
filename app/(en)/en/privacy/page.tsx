import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, truncate } from '@/lib/site'
import { baseGraph } from '@/lib/schema'
import { LegalPageShell } from '@/components/legal/LegalPageShell'
import { PRIVACY_CONTENT } from '@/lib/legal-content'

// English twin of `/privacy`; the two pages declare each other via hreflang.
const META = {
  key: 'privacy',
  lang: 'en',
  title: `${PRIVACY_CONTENT.en.title} — Networker CRM`,
  description: truncate(PRIVACY_CONTENT.en.intro),
} as const
export const metadata: Metadata = pageMetadata(META)

export default function EnglishPrivacyPage() {
  return (
    <>
      <JsonLd graph={baseGraph(META.key, META.lang, META.title)} />
      <LegalPageShell routeKey={META.key} lang={META.lang} page={PRIVACY_CONTENT.en} />
    </>
  )
}
