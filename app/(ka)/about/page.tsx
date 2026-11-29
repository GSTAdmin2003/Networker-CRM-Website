import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, truncate } from '@/lib/site'
import { baseGraph } from '@/lib/schema'
import { LegalPageShell } from '@/components/legal/LegalPageShell'
import { ABOUT_CONTENT } from '@/lib/legal-content'

// Server HTML is Georgian (the default language), so the metadata is too.
const META = {
  key: 'about',
  lang: 'ka',
  title: `${ABOUT_CONTENT.ka.title} — Networker CRM`,
  description: truncate(ABOUT_CONTENT.ka.intro),
} as const
export const metadata: Metadata = pageMetadata(META)

export default function AboutPage() {
  return (
    <>
      <JsonLd graph={baseGraph(META.key, META.lang, META.title)} />
      <LegalPageShell routeKey={META.key} lang={META.lang} page={ABOUT_CONTENT.ka} />
    </>
  )
}
