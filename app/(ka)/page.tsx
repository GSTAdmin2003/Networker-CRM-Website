import type { Metadata } from 'next'
import LandingPage from '@/components/LandingPage'
import { JsonLd } from '@/components/JsonLd'
import { HOME_META, pageMetadata } from '@/lib/site'
import { baseGraph, faqPage, softwareApplication } from '@/lib/schema'
import { homeFaq } from '@/lib/content/faq'
import { absUrl, route } from '@/lib/routes'

const TEAM_PHOTOS = {
  tsotne: '/team/tsotne.jpg',
  davit: '/team/davit.jpg',
  levan: '/team/levan.jpg',
}

// Georgian is the default language and owns `/`; the English version is `/en`.
export const metadata: Metadata = pageMetadata({ key: 'home', lang: 'ka', ...HOME_META.ka })

export default function Page() {
  return (
    <>
      <JsonLd graph={[...baseGraph('home', 'ka', HOME_META.ka.title), softwareApplication('ka', HOME_META.ka.description), faqPage(homeFaq('ka'), absUrl(route('home').path.ka))]} />
      <LandingPage photos={TEAM_PHOTOS} lang="ka" />
    </>
  )
}
