import type { Lang } from '@/lib/i18n'
import type { FaqItem } from '@/lib/content/faq'

/**
 * The head-term page "CRM სისტემა საქართველოში" / "CRM system in Georgia".
 * Intent: commercial investigation ("what is a CRM, how do I choose one in
 * Georgia"), distinct from the home page (product + brand).
 *
 * Copy rules: facts about Networker only from the site (hero, features,
 * team); neutral definitions of CRM terms; selection criteria phrased as
 * advice, not as claims about other vendors. No competitor names and no
 * figures; the site publishes no price (pricing is quoted on a demo), so this
 * file must not contain a currency literal.
 * TODO(CTO): native-speaker review of all Georgian copy on this page.
 */
export interface CrmPageContent {
  meta: { title: string; description: string }
  breadcrumbLabel: string
  h1: string
  answer: string
  takeawaysLabel: string
  takeaways: string[]
  definitions: { h2: string; items: { term: string; text: string }[] }
  criteria: { h2: string; intro: string; items: string[] }
  how: { h2: string; paragraphs: string[] }
  table: { h2: string; caption: string; head: [string, string]; rows: { criterion: string; networker: string }[] }
  audience: { h2: string; paragraphs: string[] }
  faqH2: string
  faq: FaqItem[]
  cta: { text: string; label: string; secondary: string }
  updatedLabel: string
}

export const CRM_PAGE: Record<Lang, CrmPageContent> = {
  ka: {
    meta: {
      title: 'CRM სისტემა საქართველოში: როგორ აირჩიოთ — Networker',
      description:
        'რა არის CRM სისტემა და როგორ აირჩიოთ ის საქართველოში: ქართული ენა, ტელეფონია, WhatsApp, Meta ლიდები და სრული ფასი. როგორ პასუხობს ამას Networker CRM.',
    },
    breadcrumbLabel: 'გვერდის მდებარეობა',
    h1: 'CRM სისტემა საქართველოში',
    answer:
      'CRM სისტემა (Customer Relationship Management) არის პროგრამა, რომელშიც გაყიდვების გუნდი კლიენტებთან მთელ კომუნიკაციას — ზარებს, შეტყობინებებს, ლიდებს და გარიგებებს — ერთ ადგილას აღრიცხავს და მართავს. საქართველოში CRM-ის არჩევისას მთავარი კითხვებია: ესმის თუ არა სისტემას ქართული ენა, აქვს თუ არა ჩაშენებული ქართული ტელეფონია, მუშაობს თუ არა WhatsApp-თან და Facebook/Instagram-ის ლიდებთან და რა შედის ფასში. Networker CRM შექმნილია ზუსტად ამ საჭიროებებისთვის.',
    takeawaysLabel: 'მთავარი',
    takeaways: [
      'CRM ერთ სისტემაში აერთიანებს კლიენტთან კომუნიკაციის ისტორიას, ლიდებს და გაყიდვების ეტაპებს.',
      'ქართული გუნდისთვის მნიშვნელოვანია ქართული ენის მხარდაჭერა, მათ შორის ზარების ტრანსკრიფცია.',
      'ზარები, WhatsApp მიმოწერა და Meta-ს ლიდები CRM-ში ავტომატურად უნდა ხვდებოდეს, ხელით გადატანის გარეშე.',
      'შეადარეთ სრული ფასი: გაარკვიეთ, შედის თუ არა ფასში ტელეფონია, AI და ინტეგრაციები.',
      'Networker CRM ერთ პლატფორმაზე აერთიანებს ქართულ SIP ნომერს, ქართული ენის ტრანსკრიფციას, AI-ს ყველა ზარზე, საერთო WhatsApp Inbox-ს და Meta-დან ლიდების მიღებას.',
    ],
    definitions: {
      h2: 'რა არის CRM და რას ნიშნავს მასთან დაკავშირებული ტერმინები?',
      items: [
        { term: 'CRM', text: 'კლიენტებთან ურთიერთობის მართვის სისტემა: კონტაქტების, ლიდების, გარიგებებისა და კომუნიკაციის ისტორიის ერთიანი ბაზა გაყიდვების გუნდისთვის.' },
        { term: 'ლიდი', text: 'პოტენციური კლიენტი, რომელმაც ინტერესი გამოხატა — მაგალითად, შეავსო Facebook-ის ან Instagram-ის რეკლამის ფორმა ან დარეკა.' },
        { term: 'Pipeline', text: 'გაყიდვების ეტაპების დაფა (მაგალითად: ახალი → დაკავშირებული → კვალიფიცირებული → მოგებული), სადაც ჩანს, სად დგას თითოეული გარიგება.' },
        { term: 'SIP ნომერი', text: 'სატელეფონო ნომერი, რომელიც ინტერნეტით მუშაობს. CRM-ში ჩაშენებული SIP ნომრით ზარები პირდაპირ სისტემიდან ხორციელდება და ავტომატურად აღირიცხება.' },
        { term: 'საერთო Inbox', text: 'გუნდის ერთიანი შემოსულების ყუთი, სადაც ყველა მენეჯერის WhatsApp მიმოწერა ერთად ჩანს და კლიენტის ჩანაწერთანაა დაკავშირებული.' },
        { term: 'ტრანსკრიფცია', text: 'ზარის აუდიოჩანაწერის ავტომატური გადაყვანა ტექსტად, რათა საუბრის შინაარსი მოძებნადი და გაანალიზებადი იყოს.' },
      ],
    },
    criteria: {
      h2: 'როგორ ავირჩიოთ CRM სისტემა საქართველოში?',
      intro: 'სანამ CRM სისტემას აირჩევთ, გადაამოწმეთ შემდეგი კრიტერიუმები:',
      items: [
        'ქართული ენა: ესმის თუ არა სისტემას ქართული, მათ შორის ქართულ ენაზე წარმოებული ზარები (ტრანსკრიფცია).',
        'ტელეფონია: ჩაშენებული ქართული ნომერი, ზარების ავტომატური მიბმა ლიდზე და ჩაწერა.',
        'WhatsApp: გუნდის საერთო Inbox, რომ მიმოწერა პირად ტელეფონებში არ დარჩეს.',
        'ლიდების მიღება: Facebook-ისა და Instagram-ის ლიდები ავტომატურად უნდა შემოდიოდეს, CSV ფაილების გარეშე.',
        'ავტომატიზაცია: AI, რომელიც ზარის შემდეგ ამოცანებს და შემდეგ ნაბიჯებს ამზადებს.',
        'მენეჯმენტის ხედვა: ზარების შეფასება, ანალიტიკა და KPI-ები.',
        'სრული ფასი: რა შედის ფასში და რა ფასდება ცალკე (წუთები, AI, ინტეგრაციები, დანამატები).',
      ],
    },
    how: {
      h2: 'როგორ პასუხობს ამ კრიტერიუმებს Networker CRM?',
      paragraphs: [
        'Networker CRM შექმნილია ქართული SMB გაყიდვების გუნდებისთვის. ტელეფონია ჩაშენებულია ნამდვილი ქართული SIP ნომრით და არა გადამისამართებით: ზარები ავტომატურად შესაბამის ლიდთან ნაწილდება, ზარების ჩაწერა ულიმიტოა და ყველა ჩანაწერი პლატფორმაზე ინახება.',
        'ზარის დასრულებისთანავე სისტემა საუბარს ქართულ ენაზე ტრანსკრიფციას უკეთებს, ხოლო AI ტრანსკრიპტს თქვენი პროდუქტის კონტექსტის მიხედვით ამუშავებს და შემდეგ ნაბიჯებს ამზადებს: ამოცანებს, WhatsApp-ის შეტყობინებების შაბლონებს და შეტყობინებებს მენეჯერისთვის.',
        'WhatsApp-ის მიმოწერები გუნდის საერთო Inbox-ში ინახება და ლიდის ჩანაწერთანაა დაკავშირებული, ამიტომ ისტორია კომპანიაში რჩება მაშინაც, როცა მენეჯერი კომპანიას ტოვებს. Facebook-ისა და Instagram-ის ლიდები Pipeline-ში 60 წამზე ნაკლებ დროში ხვდება, CSV ექსპორტის გარეშე. ხელმძღვანელებს აქვთ ზარების შეფასება, ანალიტიკა და KPI-ები.',
      ],
    },
    table: {
      h2: 'Networker CRM კრიტერიუმების მიხედვით',
      caption: 'Networker CRM-ის შესაბამისობა ზემოთ ჩამოთვლილ კრიტერიუმებთან.',
      head: ['კრიტერიუმი', 'Networker CRM'],
      rows: [
        { criterion: 'ქართული ენა', networker: 'ქართული ენის ტრანსკრიფცია ყველა ზარზე' },
        { criterion: 'ტელეფონია', networker: 'ჩაშენებული ქართული SIP ნომერი, ზარების ულიმიტო ჩაწერა' },
        { criterion: 'WhatsApp', networker: 'საერთო WhatsApp Inbox, მიბმული ლიდის ჩანაწერებზე' },
        { criterion: 'ლიდების მიღება', networker: 'Facebook-ისა და Instagram-ის ლიდები 60 წამზე ნაკლებ დროში' },
        { criterion: 'ავტომატიზაცია', networker: 'AI ყველა ტრანსკრიპტზე: ამოცანები, შაბლონები, შეტყობინებები' },
        { criterion: 'მენეჯმენტის ხედვა', networker: 'ზარების შეფასება, ანალიტიკა და KPI' },
        { criterion: 'ფასის სტრუქტურა', networker: 'წუთობრივი ტარიფისა და AI-ის ცალკე გადასახადის გარეშე; ღირებულება გუნდის მიხედვით, დემოს შემდეგ' },
      ],
    },
    audience: {
      h2: 'ვისთვისაა Networker CRM?',
      paragraphs: [
        'Networker CRM განკუთვნილია ქართული მცირე და საშუალო ბიზნესის (SMB) გაყიდვების გუნდებისთვის, რომლებიც კლიენტებთან ტელეფონით, WhatsApp-ით და Facebook/Instagram-ის რეკლამებით მუშაობენ და სურთ, რომ მთელი ეს კომუნიკაცია ერთ სისტემაში იყოს აღრიცხული.',
        'პროდუქტი ამჟამად Beta ვერსიაშია და გაყიდვების გუნდების პირველ ჯგუფს აკომპლექტებს. მას ქმნის თბილისში დაფუძნებული შპს ნეთვორქერ სი არ ემ.',
      ],
    },
    faqH2: 'ხშირი კითხვები CRM სისტემაზე',
    faq: [
      {
        q: 'რა არის CRM სისტემა მარტივად?',
        a: 'CRM სისტემა არის პროგრამა, რომელშიც გაყიდვების გუნდი კლიენტების კონტაქტებს, ლიდებს, გარიგებებს და კომუნიკაციის ისტორიას ერთ ადგილას ინახავს და მართავს.',
      },
      {
        q: 'რატომ სჭირდება ქართულ გაყიდვების გუნდს CRM?',
        a: 'როცა ზარები, WhatsApp მიმოწერა და ლიდები სხვადასხვა ადგილასაა, ხელმძღვანელები ვერ ხედავენ, სად დგას თითოეული გარიგება, ხოლო ისტორია იკარგება, როცა თანამშრომელი წავა. CRM ამ ყველაფერს ერთ სისტემაში აერთიანებს.',
      },
      {
        q: 'აქვს თუ არა Networker CRM-ს ქართული ენის მხარდაჭერა?',
        a: 'დიახ. Networker ზარებს ქართულ ენაზე ტრანსკრიფციას უკეთებს და AI ყველა ტრანსკრიპტს ამუშავებს. ტელეფონიისთვის გამოიყენება ქართული SIP ნომერი.',
      },
      {
        q: 'როგორ გავიგო Networker CRM-ის ღირებულება?',
        a: 'ღირებულება დამოკიდებულია გუნდის ზომასა და საჭიროებებზე, ამიტომ მას დემოზე გეტყვით. ტელეფონია, ტრანსკრიფცია, AI დამუშავება და API ხარჯები ერთ სისტემაშია, წუთობრივი ტარიფის გარეშე.',
        link: { to: 'home', hash: 'demo', label: 'დაჯავშნეთ დემო' },
      },
      {
        q: 'როგორ დავიწყო Networker CRM-ის გამოყენება?',
        a: 'Networker ამჟამად Beta ვერსიაშია და პირველ ჯგუფს აკომპლექტებს. დაჯავშნეთ დემო მთავარ გვერდზე და ჩვენ დაგიკავშირდებით.',
        link: { to: 'home', hash: 'demo', label: 'დაჯავშნეთ დემო' },
      },
    ],
    cta: { text: 'გსურთ, რომ ზარები, WhatsApp და ლიდები ერთ CRM-ში იყოს?', label: 'დაჯავშნეთ დემო', secondary: 'ნახეთ, როგორ მუშაობს' },
    updatedLabel: 'ბოლო განახლება:',
  },
  en: {
    meta: {
      title: 'CRM system in Georgia: how to choose — Networker',
      description:
        'What a CRM system is and how to choose one in Georgia: Georgian language, telephony, WhatsApp, Meta leads and the full price. How Networker CRM meets each point.',
    },
    breadcrumbLabel: 'Breadcrumb',
    h1: 'CRM system in Georgia',
    answer:
      'A CRM system (Customer Relationship Management) is software where a sales team records and manages every customer interaction — calls, messages, leads and deals — in one place. When choosing a CRM in Georgia, the key questions are whether it understands Georgian, whether it has built-in Georgian telephony, whether it works with WhatsApp and Facebook/Instagram leads, and what the price includes. Networker CRM is built for exactly these needs.',
    takeawaysLabel: 'Key takeaways',
    takeaways: [
      'A CRM keeps customer communication history, leads and sales stages in one system.',
      'For a Georgian team, Georgian language support matters, including call transcription.',
      'Calls, WhatsApp threads and Meta leads should reach the CRM automatically, without manual copying.',
      'Compare the full price: check whether telephony, AI and integrations are included.',
      'Networker CRM combines a Georgian SIP number, Georgian transcription, AI on every call, a shared WhatsApp inbox and Meta lead capture in one platform.',
    ],
    definitions: {
      h2: 'What is a CRM, and what do the related terms mean?',
      items: [
        { term: 'CRM', text: 'Customer relationship management system: one database of contacts, leads, deals and communication history for the sales team.' },
        { term: 'Lead', text: 'A potential customer who has shown interest — for example by filling in a Facebook or Instagram ad form, or by calling.' },
        { term: 'Pipeline', text: 'A board of sales stages (for example: New → Contacted → Qualified → Won) that shows where every deal stands.' },
        { term: 'SIP number', text: 'A phone number that works over the internet. With a SIP number built into the CRM, calls are made from the system and logged automatically.' },
        { term: 'Shared inbox', text: "One team inbox where every rep's WhatsApp threads are visible together and linked to the customer record." },
        { term: 'Transcription', text: 'Automatic conversion of a call recording into text, so the conversation can be searched and analysed.' },
      ],
    },
    criteria: {
      h2: 'How do you choose a CRM system in Georgia?',
      intro: 'Before you choose a CRM system, check these criteria:',
      items: [
        'Georgian language: does the system understand Georgian, including calls held in Georgian (transcription)?',
        'Telephony: a built-in Georgian number, calls linked to the lead automatically, and call recording.',
        'WhatsApp: a shared team inbox, so conversations do not stay on personal phones.',
        'Lead capture: Facebook and Instagram leads should arrive automatically, without CSV files.',
        'Automation: AI that prepares tasks and next steps after each call.',
        'Management view: call review, analytics and KPIs.',
        'Full price: what the price includes and what is billed separately (minutes, AI, integrations, add-ons).',
      ],
    },
    how: {
      h2: 'How does Networker CRM meet these criteria?',
      paragraphs: [
        'Networker CRM is built for Georgian SMB sales teams. Telephony is built in with a real Georgian SIP number, not a forwarding trick: calls route to the right lead automatically, call recording is unlimited, and every recording stays in the platform.',
        'When a call ends, the system transcribes it in Georgian, and the AI reads the transcript against your product context and prepares the next steps: tasks, WhatsApp drafts and manager alerts.',
        "WhatsApp threads live in a shared team inbox and are linked to the lead record, so the history stays with the company when a rep leaves. Facebook and Instagram leads drop into the pipeline in under 60 seconds, with no CSV exports. Managers get call review, analytics and KPIs.",
      ],
    },
    table: {
      h2: 'Networker CRM against the criteria',
      caption: 'How Networker CRM meets the criteria listed above.',
      head: ['Criterion', 'Networker CRM'],
      rows: [
        { criterion: 'Georgian language', networker: 'Georgian transcription on every call' },
        { criterion: 'Telephony', networker: 'Built-in Georgian SIP number, unlimited call recording' },
        { criterion: 'WhatsApp', networker: 'Shared WhatsApp inbox linked to lead records' },
        { criterion: 'Lead capture', networker: 'Facebook and Instagram leads in under 60 seconds' },
        { criterion: 'Automation', networker: 'AI on every transcript: tasks, drafts, alerts' },
        { criterion: 'Management view', networker: 'Manager call review, analytics and KPIs' },
        { criterion: 'Price structure', networker: 'No per-minute fees or separate AI billing; quoted per team after a demo' },
      ],
    },
    audience: {
      h2: 'Who is Networker CRM for?',
      paragraphs: [
        'Networker CRM is for Georgian small and medium-sized business (SMB) sales teams that work with customers by phone, WhatsApp and Facebook/Instagram ads, and want all of that communication recorded in one system.',
        'The product is in beta and is onboarding its first cohort of sales teams. It is built by LLC Networker CRM, based in Tbilisi.',
      ],
    },
    faqH2: 'Frequently asked questions about CRM systems',
    faq: [
      {
        q: 'What is a CRM system, in simple terms?',
        a: "A CRM system is software where a sales team keeps and manages customers' contacts, leads, deals and communication history in one place.",
      },
      {
        q: 'Why does a Georgian sales team need a CRM?',
        a: "When calls, WhatsApp threads and leads live in different places, managers can't see where each deal stands, and the history is lost when someone leaves. A CRM brings all of it into one system.",
      },
      {
        q: 'Does Networker CRM support Georgian?',
        a: 'Yes. Networker transcribes calls in Georgian and the AI reads every transcript. Telephony runs on a Georgian SIP number.',
      },
      {
        q: 'How do we get a price for Networker CRM?',
        a: 'Pricing depends on your team size and needs, so we quote it on a demo. Telephony, transcription, AI processing and API costs come in one system, with no per-minute fees.',
        link: { to: 'home', hash: 'demo', label: 'Book a demo' },
      },
      {
        q: 'How do we start using Networker CRM?',
        a: "Networker is in beta and is onboarding its first cohort. Book a demo on the home page and we'll be in touch.",
        link: { to: 'home', hash: 'demo', label: 'Book a demo' },
      },
    ],
    cta: { text: 'Want calls, WhatsApp and leads in one CRM?', label: 'Book a demo', secondary: 'See how it works' },
    updatedLabel: 'Last updated:',
  },
}
