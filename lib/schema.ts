/**
 * JSON-LD builders. Pure functions returning plain objects; a page renders
 * them as ONE `@graph` via `<JsonLd graph={[...]} />`, and the nodes point at
 * each other with `@id` references (organization ↔ website ↔ webpage ↔
 * product / FAQ / breadcrumb) instead of being disconnected blocks.
 *
 * Only facts that are on the site go in here. Missing business data is a
 * TODO(CTO), never a guess.
 */
import { I18N, type Lang } from '@/lib/i18n'
import { SITE_URL } from '@/lib/origin'
import { PRICING } from '@/lib/content/pricing'
import { faqItemId } from '@/lib/content/faq'
import { absUrl, route, type RouteKey } from '@/lib/routes'
import { CONTACT_EMAIL, LEGAL_ID, LEGAL_NAME, LEGAL_NAME_KA, ORG_DESCRIPTION, SITE_NAME } from '@/lib/site'

type Node = Record<string, unknown>

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const PRODUCT_ID = `${SITE_URL}/#product`

const pageUrl = (key: RouteKey, lang: Lang) => absUrl(route(key).path[lang])

export function organization(lang: Lang): Node {
  const t = I18N[lang]
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    alternateName: [LEGAL_NAME_KA, 'Networker'],
    description: ORG_DESCRIPTION[lang],
    url: `${SITE_URL}/`,
    // Square 512x512 PNG rendered from app/icon.svg; Google wants a raster logo (>= 112 px).
    logo: `${SITE_URL}/logo.png`,
    email: CONTACT_EMAIL,
    taxID: LEGAL_ID,
    // TODO(CTO): streetAddress, postalCode (and then LocalBusiness) once a public address exists.
    address: { '@type': 'PostalAddress', addressLocality: 'Tbilisi', addressCountry: 'GE' },
    areaServed: { '@type': 'Country', name: 'Georgia' },
    knowsLanguage: ['ka', 'en'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: CONTACT_EMAIL,
      availableLanguage: ['ka', 'en'],
      // TODO(CTO): telephone
    },
    founder: [1, 2, 3].map((n) => ({ '@type': 'Person', name: t[`team_n${n}`], jobTitle: t[`team_r${n}`] })),
    // TODO(CTO): sameAs (LinkedIn, Facebook, Instagram, YouTube), foundingDate, telephone.
  }
}

export function website(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: ['ka', 'en'],
    publisher: { '@id': ORG_ID },
  }
}

export function webPage(key: RouteKey, lang: Lang, name: string): Node {
  const url = pageUrl(key, lang)
  const r = route(key)
  return {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    inLanguage: lang,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    dateModified: r.lastModified[lang],
    ...(r.parent ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
  }
}

/**
 * Offer.priceValidUntil: 31 December of the next calendar year, computed at
 * build time so a rebuild keeps it in the future (Google flags past dates).
 */
function priceValidUntil(now = new Date()): string {
  return `${now.getUTCFullYear() + 1}-12-31`
}

export function softwareApplication(lang: Lang, description: string): Node {
  const home = pageUrl('home', lang)
  const price = String(PRICING.amount)
  return {
    '@type': 'SoftwareApplication',
    '@id': PRODUCT_ID,
    name: SITE_NAME,
    url: home,
    inLanguage: lang,
    description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    featureList: [...PRICING.included[lang]],
    offers: {
      '@type': 'Offer',
      // The currency the price is advertised in on the page (the visible price);
      // not a statement about the billing currency.
      price,
      priceCurrency: PRICING.currency,
      url: `${home}#pricing`,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price,
        priceCurrency: PRICING.currency,
        unitCode: 'MON',
        referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'user' },
      },
      availability: 'https://schema.org/InStock',
      priceValidUntil: priceValidUntil(),
      // TODO(CTO): eligibleRegion once the beta pricing status is confirmed.
    },
    publisher: { '@id': ORG_ID },
  }
}

export function faqPage(items: readonly { q: string; a: string }[], url: string): Node {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    mainEntity: items.map((it, i) => ({
      '@type': 'Question',
      '@id': `${url}#${faqItemId(i)}`,
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  }
}

export function breadcrumbList(key: RouteKey, lang: Lang): Node {
  const chain: RouteKey[] = []
  for (let k: RouteKey | undefined = key; k; k = route(k).parent) chain.unshift(k)
  const url = pageUrl(key, lang)
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: chain.map((k, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: route(k).title[lang],
      item: pageUrl(k, lang),
    })),
  }
}

/** The nodes every page carries: Organization, WebSite and its own WebPage (+ BreadcrumbList on sub-pages). */
export function baseGraph(key: RouteKey, lang: Lang, name: string): Node[] {
  return [
    organization(lang),
    website(),
    webPage(key, lang, name),
    ...(route(key).parent ? [breadcrumbList(key, lang)] : []),
  ]
}
