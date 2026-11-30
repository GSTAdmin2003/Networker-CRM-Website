# SEO, AI search and crawler policy

The public site is served at the bare apex **https://networkercrm.ge** (`www` redirects to it; the CRM app is on
`crm.networkercrm.ge`). Every canonical URL, sitemap entry, social preview and structured-data URL is built from
`SITE_URL` in `lib/origin.ts` (override with `NEXT_PUBLIC_SITE_URL` at build time).

Background: the research report (`docs/seo/research-report.md`) and the reusable playbook (`docs/seo/playbook.md`).

## Pages and languages

Georgian is the default and is unprefixed; English lives under `/en`. The URL alone decides the language: there is
no stored preference, no Accept-Language/IP redirect and no in-page toggle. Each language has its own root layout
(`app/(ka)`, `app/(en)`), so `<html lang>` is right in the server HTML.

| Key | Georgian | English |
|---|---|---|
| home | `/` | `/en` |
| crm | `/crm-sistema` | `/en/crm-system` |
| about | `/about` | `/en/about` |
| privacy | `/privacy` | `/en/privacy` |
| terms | `/terms` | `/en/terms` |

## What lives where

| Piece | Where |
|---|---|
| Route registry (paths per language, per-language `lastModified`, title, breadcrumb parent) | `lib/routes.ts` |
| Origin | `lib/origin.ts` |
| Per-page metadata: title, description, canonical, hreflang ka/en/x-default, Open Graph, Twitter | `pageMetadata()` in `lib/site.ts` |
| Home title/description, entity description, social image record (`OG_IMAGE`) | `HOME_META`, `ORG_DESCRIPTION`, `OG_IMAGE` in `lib/site.ts` |
| Site-wide defaults (robots meta, verification, applicationName) | `siteMetadata` in `lib/site.ts` |
| JSON-LD builders (Organization, WebSite, WebPage, SoftwareApplication, FAQPage, BreadcrumbList) | `lib/schema.ts`; rendered as one `@graph` per page by `components/JsonLd.tsx` |
| The ONE pricing record (amount, included features, bundled costs, add-ons) and formatters | `lib/content/pricing.ts`; UI strings use `{amount}` / `{price}` / `{priceLine}` tokens resolved by `makeT` |
| Home FAQ (10 Q&A, ka + en; feeds the section AND FAQPage) | `lib/content/faq.ts`, `components/landing/Faq.tsx` |
| Head-term page content and renderer | `lib/content/crm-page.ts`, `components/content/CrmPage.tsx`, `components/content/PriceSummary.tsx` |
| Language switch (links to the same page in the other language) | `components/site/LangSwitch.tsx` |
| Header for non-home pages, skip link, brand mark | `components/site/SiteHeader.tsx`, `SkipLink.tsx`, `LogoMark.tsx` |
| `sitemap.xml` (every route × language, with alternates and lastmod) | `app/sitemap.ts` |
| `robots.txt` | `app/robots.ts` |
| `/llms.txt` (static) | `app/llms.txt/route.ts` |
| Social images `/og/ka`, `/og/en` (static PNG, Georgian font bundled) | `app/og/[lang]/route.tsx`, `components/og/socialImage.tsx`, `assets/fonts/` (Noto Sans Georgian Bold, OFL) |
| Fonts: brand fonts (Latin) + Noto Sans Georgian (every Georgian glyph) | `app/root-shell.tsx`; stacks `--ff-head/--ff-body/--ff-mono` in `app/globals.css` |
| `X-Robots-Tag: noindex` on `/api/*` | `next.config.ts` |

## Adding a page

1. Add an entry to `ROUTES` in `lib/routes.ts` (key, both paths, both `lastModified` dates, `changeFrequency`,
   `priority`, both titles, `parent: 'home'`).
2. Add `app/(ka)/<slug>/page.tsx` and `app/(en)/en/<slug>/page.tsx`. Each exports
   `metadata = pageMetadata({ key, lang, title, description })` and renders
   `<JsonLd graph={baseGraph(key, lang, title)} />` plus the content.
3. Sitemap, hreflang, the language switch, breadcrumbs and `llms.txt` follow automatically.
4. Add the page to the hard-coded expectations in `scripts/seo-check.mjs` (pair table and node types) — on purpose a
   separate list, so a page that drops out of the registry is caught.

**`lastModified`**: bump a language's date (YYYY-MM-DD, Tbilisi time) in the commit that changes that language's
visible main text, title or description. Header/footer, fonts, JSON-LD, CSS and routing changes don't count.

## Crawler policy (`app/robots.ts`)

- `*`: everyone may crawl everything except `/api/`. `/_next/` is **not** blocked — Google needs the JS/CSS.
- One explicit allow group for search engines (Googlebot, Bingbot, Applebot, DuckDuckBot, YandexBot), AI answer
  engines (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, DuckAssistBot,
  MistralAI-User) and AI training crawlers (GPTBot, ClaudeBot, anthropic-ai, Google-Extended, Applebot-Extended,
  CCBot, Amazonbot, meta-externalagent, cohere-ai). It repeats `Disallow: /api/` because a bot with its own group
  ignores `*`.
- SEO-tool scrapers and bulk bots (AhrefsBot, SemrushBot, MJ12bot, DotBot, BLEXBot, DataForSeoBot, serpstatbot,
  MegaIndex, Barkrowler, PetalBot, Bytespider, ImagesiftBot) are disallowed.
- To opt a crawler out (e.g. a training crawler), move it from `ALLOWED_BOTS` to `BLOCKED_BOTS`.
- `robots.txt` is voluntary. It stops well-behaved bots only; it is not access control.

## Verification

- `npm run seo:verify` — builds, starts the server on a free port and runs `scripts/seo-check.mjs` (status, `<html
  lang>`, one H1, canonical, reciprocal hreflang, one JSON-LD graph with the right node types, breadcrumbs, language
  switch, sitemap, OG images, robots.txt effective access per bot, llms.txt, FAQ count, price, no wrong domain).
  Against an already running server: `npm run seo:check -- http://localhost:3000`.
- `node scripts/measure-fonts-cwv.mjs` — headless-Chrome harness: mobile CWV (LCP, CLS, font-swap shifts), Georgian
  glyph coverage (`--glyphs samples.json`) and font preloads (`--preload /a /b`). See the header of the script.
- Structured data: paste a page's JSON-LD into https://validator.schema.org and the Rich Results Test.

## After deploying (manual steps)

1. Google Search Console: add the domain property, submit `https://networkercrm.ge/sitemap.xml`, URL-inspect `/`,
   `/en`, `/crm-sistema`.
2. Bing Webmaster Tools: import from Search Console and submit the same sitemap.
3. Check `curl -s https://networkercrm.ge/robots.txt` and `https://networkercrm.ge/llms.txt`; paste `/` and
   `/crm-sistema` into the Rich Results Test.

## Known limits

- FAQPage markup does not produce a Google rich result for this kind of site (restricted since 2023); it is there
  for AI/entity parsing.
- No LocalBusiness schema until a public street address and phone exist; `sameAs`, `telephone` and `foundingDate` are
  TODO(CTO) in `lib/schema.ts`. The Organization logo is `public/logo.png` (512x512, rendered from `app/icon.svg`).
- The default Next.js 404 page has no site layout; it is `noindex`, which is what matters.
- All Georgian copy was drafted from existing site strings; a native speaker should review it.
