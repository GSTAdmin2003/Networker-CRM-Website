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

export const metadata: Metadata = pageMetadata({ key: 'home', lang: 'en', ...HOME_META.en })

export default function EnglishPage() {
  return (
    <>
      <JsonLd graph={[...baseGraph('home', 'en', HOME_META.en.title), softwareApplication('en', HOME_META.en.description), faqPage(homeFaq('en'), absUrl(route('home').path.en))]} />
      <LandingPage photos={TEAM_PHOTOS} lang="en" />
    </>
  )
}
