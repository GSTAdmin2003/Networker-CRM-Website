import { I18N, type Lang } from '@/lib/i18n'
import { PRICING, priceLine } from '@/lib/content/pricing'
import type { LocaleLink } from '@/lib/routes'

/**
 * Home-page FAQ. One source for the visible FAQ section AND the FAQPage
 * JSON-LD, so they can never differ. Answers are plain text built only from
 * facts already on the site (hero, features, pricing, team, privacy policy);
 * prices come from the pricing record. No competitor names or claims here.
 */
export type FaqLink = LocaleLink
export interface FaqItem {
  q: string
  /** Plain text (schema-safe); prices already interpolated. */
  a: string
  /** Resolved per language only by `localeHref()`. */
  link?: FaqLink & { label: string }
}

/**
 * Stable fragment id of the n-th FAQ item (0-based index) inside the FAQ
 * section `sectionId`: `faq-1`, `faq-2`, ... Same scheme in ka and en, used by
 * the `<details>` elements, the FAQPage JSON-LD Question `@id`s and llms.txt.
 */
export const faqItemId = (index: number, sectionId = 'faq') => `${sectionId}-${index + 1}`

const list = (items: readonly string[]) => items.join(', ')

export function homeFaq(lang: Lang): FaqItem[] {
  const t = I18N[lang]
  const founders = [1, 2, 3].map((n) => `${t[`team_n${n}`]} (${t[`team_r${n}`]})`).join(', ')
  if (lang === 'ka') {
    return [
      {
        q: 'რა არის Networker CRM და ვისთვისაა ის?',
        a: 'Networker CRM არის ყველაფერი-ერთში CRM სისტემა ქართული SMB გაყიდვების გუნდებისთვის. ის ერთ პლატფორმაზე აერთიანებს ქართულ SIP ნომერს, AI-ს ყველა ზარზე, საერთო WhatsApp Inbox-ს და Meta-დან ლიდების მიღებას. პროდუქტს ქმნის შპს ნეთვორქერ სი არ ემ (ს/კ 404818293), თბილისი, საქართველო.',
      },
      {
        q: 'რა ღირს Networker CRM და რა შედის ფასში?',
        a: `${priceLine('ka')}. ძირითად გეგმაში შედის: ${list(PRICING.included.ka)}. ტელეფონია, ქართული ტრანსკრიფცია, AI დამუშავება, WhatsApp, Meta ლიდების მიღება და ყველა API ხარჯი ფასშია გათვალისწინებული — წუთობრივი ტარიფისა და AI-ის ცალკე გადასახადის გარეშე. დამატებითი სერვისები (${list(PRICING.addOns.ka)}) ცალკე ფასდება.`,
        link: { to: 'home', hash: 'pricing', label: 'ფასის ნახვა' },
      },
      {
        q: 'აკეთებს თუ არა Networker ზარების ტრანსკრიფციას ქართულ ენაზე?',
        a: 'დიახ. Networker ზარებს ქართულ ენაზე ტრანსკრიფციას უკეთებს, ხოლო AI ყველა ტრანსკრიპტს თქვენი პროდუქტის კონტექსტის მიხედვით ამუშავებს.',
      },
      {
        q: 'რას აკეთებს AI ზარის დასრულების შემდეგ?',
        a: 'ზარის დასრულებისთანავე AI ტრანსკრიპტს თქვენი პროდუქტის კონტექსტის მიხედვით ამუშავებს და შემდეგ ნაბიჯებს ამზადებს: ამოცანებს, WhatsApp-ის შეტყობინებების შაბლონებს და შეტყობინებებს მენეჯერისთვის — ყველაფერი მზადაა შემდეგ ზარამდე.',
      },
      {
        q: 'ვიღებთ თუ არა ქართულ სატელეფონო ნომერს?',
        a: 'დიახ. ფასში შედის ნამდვილი ქართული SIP ნომერი (ინტერნეტით მომუშავე სატელეფონო ნომერი) და არა უბრალო გადამისამართება. ზარები ავტომატურად შესაბამის ლიდთან ნაწილდება, ზარების ჩაწერა ულიმიტოა და ყველა ჩანაწერი პლატფორმაზე ინახება.',
      },
      {
        q: 'როგორ მუშაობს საერთო WhatsApp Inbox?',
        a: 'WhatsApp-ის მიმოწერები გუნდის ერთ საერთო Inbox-ში ინახება და ლიდის ჩანაწერებთან არის დაკავშირებული. მენეჯერებს პირადი ტელეფონები აღარ სჭირდებათ, ხოლო მიმოწერის ისტორია კომპანიაში რჩება მაშინაც, როცა მენეჯერი კომპანიას ტოვებს.',
      },
      {
        q: 'შეიძლება თუ არა Facebook-ისა და Instagram-ის ლიდები პირდაპირ CRM-ში მოხვდეს?',
        a: 'დიახ. Facebook-ისა და Instagram-ის ლიდები თქვენს Pipeline-ში (გაყიდვების ეტაპების დაფაში) 60 წამზე ნაკლებ დროში ხვდება, CSV ექსპორტის გარეშე.',
      },
      {
        q: 'რით განსხვავდება Networker სხვა CRM სისტემებისგან?',
        a: 'Networker ერთ პლატფორმაში აერთიანებს ჩაშენებულ ქართულ ტელეფონიას, ქართული ენის ტრანსკრიფციას, AI-ს ყველა ზარზე, საერთო WhatsApp Inbox-ს და Meta-დან ლიდების მიღებას — ერთ ფასად მომხმარებელზე და წუთობრივი ტარიფის გარეშე.',
        link: { to: 'crm', label: 'CRM სისტემა საქართველოში' },
      },
      {
        q: 'ხელმისაწვდომია თუ არა Networker ახლა და როგორ შევუერთდე?',
        a: 'Networker ამჟამად Beta ვერსიაშია და ქართული SMB გაყიდვების გუნდების პირველ ჯგუფს აკომპლექტებს. მოითხოვეთ წვდომა ამ გვერდზე და ჩვენ დაგიკავშირდებით.',
        link: { to: 'home', hash: 'waitlist', label: 'მოითხოვეთ წვდომა' },
      },
      {
        q: 'ვინ ქმნის Networker-ს და როგორ ინახება ჩვენი მონაცემები?',
        a: `Networker-ს სამი თანადამფუძნებელი ქმნის: ${founders}. კონფიდენციალურობის პოლიტიკის მიხედვით, თითოეული კლიენტის მონაცემები ლოგიკურად იზოლირებულია, მგრძნობიარე ავტორიზაციის მონაცემები და საიდუმლო გასაღებები დაშიფრულად ინახება, ჩვენ პერსონალურ მონაცემებს არ ვყიდით და AI პროვაიდერებს არ ვაძლევთ კლიენტების მონაცემების საკუთარი მოდელების სასწავლად გამოყენების უფლებას.`,
        link: { to: 'privacy', label: 'კონფიდენციალურობის პოლიტიკა' },
      },
    ]
  }
  return [
    {
      q: 'What is Networker CRM and who is it for?',
      a: 'Networker CRM is an all-in-one CRM system for Georgian SMB sales teams. It bundles a Georgian SIP number, AI on every call, a shared WhatsApp inbox and Meta lead capture into one platform. It is built by LLC Networker CRM (ID 404818293) in Tbilisi, Georgia.',
    },
    {
      q: 'How much does Networker CRM cost and what is included?',
      a: `${priceLine('en')}. The base plan includes: ${list(PRICING.included.en)}. Telephony, Georgian transcription, AI processing, WhatsApp, Meta lead intake and all API costs are bundled, with no per-minute fees and no separate AI billing. Optional add-ons (${list(PRICING.addOns.en)}) are priced separately.`,
      link: { to: 'home', hash: 'pricing', label: 'See pricing' },
    },
    {
      q: 'Does Networker transcribe calls in Georgian?',
      a: 'Yes. Networker transcribes calls natively in Georgian, and the AI reads every transcript against your product context.',
    },
    {
      q: 'What does the AI do after a call?',
      a: 'When a call ends, the AI reads the transcript against your product context and queues the next actions: tasks, WhatsApp drafts and manager alerts, handled before the next call.',
    },
    {
      q: 'Do we get a Georgian phone number?',
      a: 'Yes. The plan includes a real Georgian SIP number (a phone number that works over the internet), not a forwarding trick. Calls route to the right lead automatically, call recording is unlimited, and every recording stays in the platform.',
    },
    {
      q: 'How does the shared WhatsApp inbox work?',
      a: "WhatsApp threads live in one shared team inbox and are linked to lead records. Reps don't need personal phones, and the conversation history stays with the company when a rep leaves.",
    },
    {
      q: 'Can Facebook and Instagram leads go straight into the CRM?',
      a: 'Yes. Facebook and Instagram leads drop into your pipeline (the board of sales stages) in under 60 seconds, with no CSV exports.',
    },
    {
      q: 'What makes Networker different from other CRMs?',
      a: 'Networker puts built-in Georgian telephony, native Georgian transcription, AI on every call, a shared WhatsApp inbox and Meta lead capture into one platform, at one per-user price with no per-minute fees.',
      link: { to: 'crm', label: 'CRM system in Georgia' },
    },
    {
      q: 'Is Networker available now, and how do we join?',
      a: "Networker is in beta and is onboarding its first cohort of Georgian SMB sales teams. Request access on this page and we'll be in touch.",
      link: { to: 'home', hash: 'waitlist', label: 'Request access' },
    },
    {
      q: 'Who builds Networker, and how is our data handled?',
      a: `Networker is built by three co-founders: ${founders}. Under our privacy policy, each customer's data is logically isolated, sensitive credentials are encrypted at rest, we do not sell personal data, and AI providers may not use customer data to train their own models.`,
      link: { to: 'privacy', label: 'Privacy Policy' },
    },
  ]
}
