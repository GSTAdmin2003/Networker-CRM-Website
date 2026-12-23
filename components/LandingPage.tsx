'use client'
import { useState } from 'react'
import { makeT, Lang } from '@/lib/i18n'
import { Nav } from '@/components/landing/Nav'
import { Hero } from '@/components/landing/Hero'
import { Problem } from '@/components/landing/Problem'
import { Features } from '@/components/landing/Features'
import { Compare } from '@/components/landing/Compare'
import { Team } from '@/components/landing/Team'
import { DemoCta } from '@/components/landing/DemoCta'
import { Footer } from '@/components/landing/Footer'
import { ContactModal } from '@/components/landing/ContactModal'
import { DemoModal } from '@/components/landing/DemoModal'
import { Faq } from '@/components/landing/Faq'
import { homeFaq } from '@/lib/content/faq'
import { SkipLink } from '@/components/site/SkipLink'

interface Props {
  photos: { tsotne: string | null; davit: string | null; levan: string | null }
  /**
   * Language of the route rendering this page (`/` = ka, `/en` = en). The URL
   * alone decides it: no stored preference, no redirect, so the server HTML
   * that crawlers read always matches what a visitor on that URL sees.
   */
  lang: Lang
}

export default function LandingPage({ photos, lang }: Props) {
  const [modal, setModal] = useState<'contact' | 'demo' | null>(null)
  const t = makeT(lang)
  const openContact = () => setModal('contact')
  const openDemo = () => setModal('demo')
  const closeModal = () => setModal(null)

  return (
    <>
      <SkipLink label={t('skip_link')} />
      <Nav t={t} lang={lang} onDemoClick={openDemo} />
      <main id="main">
        <Hero t={t} lang={lang} onDemoClick={openDemo} />
        <Problem t={t} lang={lang} />
        <Features t={t} lang={lang} />
        <Compare t={t} lang={lang} />
        <Team t={t} lang={lang} photos={photos} />
        <Faq id="faq" lang={lang} eyebrow={t('faq_eyebrow')} heading={t('faq_title')} items={homeFaq(lang)} />
        <DemoCta t={t} lang={lang} onDemoClick={openDemo} />
      </main>
      <Footer t={t} lang={lang} onContactClick={openContact} onDemoClick={openDemo} />
      {modal === 'contact' && <ContactModal onClose={closeModal} t={t} lang={lang} />}
      {modal === 'demo' && <DemoModal onClose={closeModal} t={t} lang={lang} />}
    </>
  )
}
