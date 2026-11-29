import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { CrmPage } from '@/components/content/CrmPage'
import { CRM_PAGE } from '@/lib/content/crm-page'
import { absUrl, route } from '@/lib/routes'
import { baseGraph, faqPage } from '@/lib/schema'
import { pageMetadata } from '@/lib/site'

const LANG = 'en'
const c = CRM_PAGE[LANG]

export const metadata: Metadata = pageMetadata({ key: 'crm', lang: LANG, ...c.meta })

export default function EnglishCrmSystemPage() {
  return (
    <>
      <JsonLd graph={[...baseGraph('crm', LANG, c.meta.title), faqPage(c.faq, absUrl(route('crm').path[LANG]))]} />
      <CrmPage lang={LANG} />
    </>
  )
}
