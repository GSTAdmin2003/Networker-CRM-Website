import type { Metadata } from 'next'
import LandingPage from '@/components/LandingPage'
import { HOME_META, jsonLd, pageMetadata, softwareApplication } from '@/lib/site'

const TEAM_PHOTOS = {
  tsotne: '/team/tsotne.jpg',
  davit: '/team/davit.jpg',
  levan: '/team/levan.jpg',
}

export const metadata: Metadata = pageMetadata({ key: 'home', lang: 'en', ...HOME_META.en })

export default function EnglishPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(softwareApplication('en')) }} />
      <LandingPage photos={TEAM_PHOTOS} initialLang="en" />
    </>
  )
}
