import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, truncate } from '@/lib/site'
import { baseGraph } from '@/lib/schema'
import { LegalPageShell } from '@/components/legal/LegalPageShell'
import { PRIVACY_CONTENT } from '@/lib/legal-content'

// Server HTML is Georgian (the default language), so the metadata is too.
const META = {
  key: 'privacy',
  lang: 'ka',
  title: `${PRIVACY_CONTENT.ka.title} — Networker CRM`,
  description: truncate(PRIVACY_CONTENT.ka.intro),
} as const
export const metadata: Metadata = pageMetadata(META)

export default function PrivacyPage() {
  return (
    <>
      <JsonLd graph={baseGraph(META.key, META.lang, META.title)} />
      <LegalPageShell routeKey={META.key} lang={META.lang} page={PRIVACY_CONTENT.ka} />
    </>
  )
}
