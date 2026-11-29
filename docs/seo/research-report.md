# SEO + AI-search (GEO) research report — Networker CRM, Georgia

Date: 2026-11-29 · Branch: `feat/seo-ai-search-geo-deep-dive-for-georgia` (from `main` @ c22035f) · Stage: research (no code changed)

## 0. Precondition and corrections to the brief

- **14ff97b ("make Georgian the default site language") is not an ancestor of `origin/main`** (it exists only on `feat/georgian-default-language`). Verified with `git merge-base --is-ancestor`. The PM approved proceeding because its behaviour is **superseded by #9 (c22035f)**: `app/(ka)` owns `/` with `<html lang="ka">`, `app/(en)` owns `/en` with `<html lang="en">`, the language switcher navigates between them. Do not merge 14ff97b; it would conflict with #9.
- **"KNOWN KEY FINDING" is outdated.** The home page is no longer a client-side toggle on one URL. Verified live (`curl` as Googlebot UA): `/` serves Georgian, `/en` serves English, each with its own title, description, canonical, hreflang (ka / en / x-default→ka), OG/Twitter, JSON-LD. `localStorage['nwk-lang']` survives only as an *explicit-choice* redirect hint in `components/LandingPage.tsx:42` (never from `navigator.language`). What *is* still true: the legal pages (`/about`, `/privacy`, `/terms`) use `LegalPageShell` with the old in-page toggle and exist as **one Georgian URL only** (`components/legal/LegalPageShell.tsx:21,48`).
- **The legal pages are not "uncommitted work in the main checkout" any more.** They shipped in #8 and are on `main` (and in the sitemap). The brief's out-of-scope note is stale for them; treat their SEO as in scope (see P1-1) but confirm with the PM.
- **Production domain is `https://networkercrm.ge`, not `networker.ge`.** #9 fixed the canonical origin (`lib/site.ts:SITE_URL`). `https://networker.ge` is an unrelated "Storage Catalog" app (checked 2026-11-29). `www.networkercrm.ge` 301→apex, `http` 308→https, `/en/` 308→`/en`. The CRM app is on `crm.networkercrm.ge`. Any docs or copy that say `networker.ge` are wrong.

## 1. Guide checklists

Extracted in full from the two PDFs (Skia/PDF with ToUnicode maps; extracted with a custom Python parser because poppler is absent). Status column: ✅ done on main (#9) · 🟡 partial · ❌ missing · ➖ not applicable / off-site / CTO data. "Ref" = where it is in the audit/gap list below.

### 1a. SEO guide (`Master Guide to Ranking #1 in Search Engines`)

| ID | Recommendation | Status | Ref |
|---|---|---|---|
| SEO-1 | Align with the 4 stages: crawl, index, rank, serve (framing) | ➖ | – |
| SEO-2 | Priorities: content relevance, backlinks, content quality; trust/authority, click behaviour and brand are multipliers | ❌ (no backlinks/brand signals) | P0-5 |
| SEO-3 | Judge CWV on field data (CrUX, 28 days, p75); pass LCP+INP+CLS | 🟡 lab only, no field data yet | §3.7, P2-4 |
| SEO-4 | Skip meta keywords, keyword stuffing, paid links, chasing PageSpeed 100 | ✅ (none used) | – |
| SEO-5 | robots.txt: allow all public content + CSS/JS, block traps (admin/cart/filters), reference sitemap | ✅ | §3.3 |
| SEO-6 | XML sitemap only 200 OK canonical indexable URLs; submit to GSC and Bing | 🟡 sitemap ok; submission is manual | P0-5 |
| SEO-7 | LCP ≤ 2.5 s: preload hero, modern formats, CDN, low TTFB, no render-blocking | ✅ measured ~1.0–1.3 s simulated mobile | §3.7 |
| SEO-8 | INP ≤ 200 ms: split long tasks, defer third-party, small DOM | ✅ 522 DOM nodes, 158 KB JS (not measured as INP, no field data) | §3.7 |
| SEO-9 | CLS ≤ 0.1: width/height on images, reserve space, `font-display: swap` | 🟡 CLS 0.00 measured; team images use `fill`; Georgian fallback-font swap not measured on real devices | P1-4 |
| SEO-10 | Mobile-first, HTML-first (SSR/SSG, same text/links/structured data on mobile) | ✅ both home routes static, text in raw HTML | §3.1 |
| SEO-11 | Self-referencing canonical on every indexable page; one URL version (https, slash policy, www vs non-www) | ✅ | §3.2 |
| SEO-12 | 301s, no chains, no 404 internal links, no soft 404s | ✅ (308 used by Next, equivalent) | §0 |
| SEO-13 | Inspect top-5 SERP to confirm intent per keyword | ✅ done here for ka/en queries (§4) | §4 |
| SEO-14 | Match page format to intent (informational / commercial / transactional / navigational) | ❌ single transactional/waitlist page; no commercial/informational pages | P0-1 |
| SEO-15 | Unique title ~50–60 chars, primary keyword near the front | 🟡 ka title has no "CRM სისტემა"/"საქართველო"; en title ok | P0-2 |
| SEO-16 | Meta description ~140–155 chars | 🟡 present; ka is ~150 but keyword-light (check length in plan) | P0-2 |
| SEO-17 | One H1, descriptive H2/H3 mapped to secondary keywords and sub-questions | 🟡 one H1; H2s are slogans, not queries | P0-2 |
| SEO-18 | Hub-and-spoke topical authority; descriptive anchors | ❌ single page, no cluster | P0-1 |
| SEO-19 | Avoid keyword cannibalisation (one URL per cluster) | ✅ trivially (one page per language) | – |
| SEO-20 | People-first content, E-E-A-T (YMYL especially; this is B2B, not YMYL) | 🟡 | P0-6 |
| SEO-21 | Prove first-hand experience: original photos, proprietary data, case studies, test results | ❌ no case studies, no data | P0-4 (CTO data) |
| SEO-22 | Transparent authorship: bylines → author bio pages with credentials/LinkedIn; About, Contact, Editorial policy | 🟡 team section + `/about` exist; no LinkedIn/sameAs; no Contact page | P0-4 |
| SEO-23 | JSON-LD: Organization, Article, Product, BreadcrumbList, FAQPage, LocalBusiness; validate in Rich Results Test | 🟡 Organization, WebSite, SoftwareApplication; missing FAQPage, BreadcrumbList (little depth), LocalBusiness (no real data) | P1-3 |
| SEO-24 | Freshness: accurate publish/"Last Updated" dates; refresh high-value pages | 🟡 sitemap lastmod fixed; no visible date | P2-2 |
| SEO-25 | Backlinks: relevance/quality over volume | ❌ | P0-5 |
| SEO-26 | Publish linkable assets (surveys, benchmarks, calculators, templates) | ❌ | P2-5 (off-site) |
| SEO-27 | Digital PR: data, expert commentary to press/podcasts | ❌ | P0-5 |
| SEO-28 | Reclaim unlinked mentions / broken-link backlinks / 301 dead URLs with backlinks | ➖ no history; networker.ge is unrelated | P2-5 |
| SEO-29 | Route internal link equity from informational pages to commercial pages | ❌ no informational pages | P0-1 |
| SEO-30 | Grow branded search and CTR; no intrusive pop-ups; answer above the fold | 🟡 hero answers; contact modal is user-triggered only | – |
| SEO-31 | Local pack: Google Business Profile (categories, address, hours, services), reviews, engagement | ❌ no GBP evidence | P0-5 |
| SEO-32 | Local organic: dedicated page per core service; city/geo keywords in content and titles; NAP consistency; local backlinks | ❌ | P0-1, P0-4 |
| SEO-33 | Citations and "best of" lists | ❌ absent from every Georgian "best CRM" list found (§4) | P0-5 |
| SEO-34 | ccTLD `.ge` (strongest country signal) or language subfolders on .com | ✅ `.ge`; `/en` subfolder | – |
| SEO-35 | Bidirectional hreflang with self-reference and x-default (HTML or sitemap) | 🟡 home pair ok (HTML + sitemap). Legal pages: no English URL, no alternates | P1-1 |
| SEO-36 | No forced IP redirects; manual language selector | ✅ (no IP/Accept-Language redirect); selector is a `<button>`, not a crawlable link | P1-2 |
| SEO-37 | LocalBusiness JSON-LD, most specific subtype: name, address, geo, telephone, hours, priceRange, sameAs | ❌ needs CTO data | P0-4 |
| SEO-38 | Native-language keyword research, not literal translation | 🟡 done in §4; copy still brand-first | P0-2 |
| SEO-39 | Local proof and currency: prices in local currency, local regulations, local testimonials; no doorway pages | ❌ price only in USD ($60); no GEL; no local proof | P1-5 |
| SEO-40 | Regional links/search engines (Bing/Yandex/Naver where relevant) | ❌ Bing Webmaster not confirmed | P0-5 |
| SEO-41 | Expect 4–12 weeks for technical/on-page, 3–6 months for content/links; don't revert prematurely | ➖ | PR (d) |
| SEO-42 | Weekly GSC + Bing monitoring | ➖ off-site | PR (d) |
| SEO-43 | Segment performance by country/page type (GSC + GA4) | ➖ | PR (d) |
| SEO-44 | Monthly "striking distance" (pos 4–15) audit | ➖ | PR (d) |
| SEO-45 | Quarterly crawl audits (broken links, orphans, duplicate titles, redirect chains, hreflang) | ➖ | PR (d) |
| SEO-46 | Prune/refresh every 3–6 months | ➖ | P2-2 |

### 1b. GEO guide (`Master Guide to Ranking #1 in AI Search`)

| ID | Recommendation | Status | Ref |
|---|---|---|---|
| GEO-1 | GEO = be the source AI retrieves, trusts, cites; no single "AI search"; no guarantees (framing) | ➖ | – |
| GEO-2 | Princeton/KDD: quotations (+41%), statistics (+31%), credible external citations (+28%) lift visibility; keyword stuffing −8–9% | ❌ no quotations/stats with sources; one unlinked "Source: Gartner" | P0-6 |
| GEO-3 | Traditional SEO is the prerequisite (37.1% of AI Overview citations rank top-10) | 🟡 | – |
| GEO-4 | `llms.txt` is harmless but ~no effect (SE Ranking, Otterly data) | ❌ 404 live | P2-1 |
| GEO-5 | Being cited in an AI Overview roughly doubles CTR; AI-referred visitors convert better | ➖ (rationale) | – |
| GEO-6 | robots.txt must not block AI search bots; explicitly allow GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended; reference sitemap | 🟡 allowed implicitly via `*`; no explicit groups. CCBot and Amazonbot are blocked | P1-6 |
| GEO-7 | Optional `llms.txt` (markdown map: brand, one-sentence summary, guides, product pages, data) | ❌ | P2-1 |
| GEO-8 | HTML-first rendering (SSR/SSG), no JS-only content | ✅ | §3.1 |
| GEO-9 | HTTPS, clean URLs, self-canonical, no redirect chains, mobile PageSpeed >90 | ✅ (no Lighthouse available; see §3.7) | §3.7 |
| GEO-10 | Submit sitemap to GSC (AI Overviews) and Bing Webmaster (ChatGPT Search etc.) | ➖ manual, unconfirmed | P0-5 |
| GEO-11 | Prompt-resolution content: target full natural-language prompts, not short-tail only | ❌ | P0-1 |
| GEO-12 | Answer-first: 2–4 sentence "Answer Block" directly under H1 and each H2 | ❌ | P0-1 |
| GEO-13 | Topic clusters: pillar + subpages for every buyer sub-question | ❌ | P0-1 |
| GEO-14 | Original data, verifiable stats, quotes, real examples, comparison tables | 🟡 one comparison table (competitor prices unsourced); no data/quotes | P0-6 |
| GEO-15 | Strict heading hierarchy; H2/H3 phrased as sub-questions | 🟡 | P0-2 |
| GEO-16 | Extractable blocks: bullet lists, comparison tables (pricing/specs/pros-cons), "Key Takeaways" | 🟡 lists + one table present; no takeaways block | P0-1 |
| GEO-17 | Dedicated FAQ on every core service/product/guide page | ❌ | P0-1 |
| GEO-18 | Define industry terms in text; critical facts never only in images/video; transcripts and alt text | 🟡 text-based; "SIP", "Pipeline", "Inbox" not defined | P0-1 |
| GEO-19 | Eliminate thin pages (<250 words); aim 500–2,000+ on core pages | 🟡 home ≈ 800 words/language; no other core pages | P0-1 |
| GEO-20 | Entity clarity: state what/who/category/how-different consistently across homepage, About, product pages, external profiles | 🟡 hero says it; `/about` and Org schema `description` missing | P1-3 |
| GEO-21 | Schema: Organization, FAQPage, Article, Product JSON-LD | 🟡 see SEO-23 | P1-3 |
| GEO-22 | Freshness and proof: author bylines, external citations, visible "Last Updated", refresh 3–6 months | ❌ | P2-2 |
| GEO-23 | Engine specifics: ChatGPT (Bing index, ChatGPT-User; hyper-specific pricing/comparison pages; Bing Webmaster) | ❌ | P0-5, P1-5 |
| GEO-24 | Engine specifics: Perplexity (Reddit, YouTube, community) | ❌ | P2-5 |
| GEO-25 | Engine specifics: Google AI Overviews (core SEO, E-E-A-T, Answer Blocks) | ❌ | P0-1 |
| GEO-26 | Off-page consensus: mentions in publications, digital PR, communities, verified review platforms (G2, niche directories) | ❌ | P0-5 |
| GEO-27 | Verified Google Business Profile = #1 local AI record (Gemini uses Maps; ChatGPT local picks were Maps-linked); complete every field | ❌ | P0-5 |
| GEO-28 | Verified reviews outweigh self-written copy; collect and answer them | ❌ | P0-5 |
| GEO-29 | ccTLD or subfolders for market separation | ✅ | – |
| GEO-30 | Bidirectional hreflang + x-default | 🟡 see SEO-35 | P1-1 |
| GEO-31 | No IP auto-redirects | ✅ | – |
| GEO-32 | LocalBusiness JSON-LD with name, address, geo, telephone, hours, priceRange, sameAs | ❌ needs CTO data | P0-4 |
| GEO-33 | Skip `geo.position` meta and image geo-tagging | ✅ not used | – |
| GEO-34 | Localise, don't translate word-for-word; research native prompts | 🟡 | P0-2 |
| GEO-35 | Local proof: local currency, regulations, service areas, local case studies, visible address and phone | ❌ | P0-4, P1-5 |
| GEO-36 | No doorway city pages | ✅ | – |
| GEO-37 | Keep entity facts identical across languages | 🟡 ka and en copy match; Org/Product schema description differs per language by design (acceptable) | – |
| GEO-38 | Identical NAP and description across GBP, LinkedIn, Crunchbase, Clutch, GoodFirms, national directories | ❌ | P0-5 |
| GEO-39 | Local news/regional media mentions (even unlinked) | ❌ | P0-5 |
| GEO-40 | Regional search engines if meaningful share (Yandex/Naver/Baidu) | ➖ Google dominant in Georgia (unverified; confirm via GSC/StatCounter) | – |
| GEO-41 | Case studies (framing) | ➖ | – |
| GEO-42 | Fixed 15–30 prompt set, ~23-word prompts, ka and en with country/city | ❌ proposed in §5 | PR (d) |
| GEO-43 | Track Recommend Rate over repeated runs across ChatGPT, Perplexity, Gemini, AI Overviews; never judge on one run (ChatGPT overlap 42%, Gemini 67%) | ❌ | PR (d) |
| GEO-44 | Reverse-engineer citation gaps from competitor footnotes | ❌ | PR (d) |
| GEO-45 | Filter GSC/GA4 by country and locale subfolder | ➖ | PR (d) |
| GEO-46 | Quarterly refresh of stats, dates, case studies, GBP | ➖ | P2-2 |

## 2. What #9 already delivers (verified on live `networkercrm.ge`, 2026-11-29) — do not redo

| Item | Evidence |
|---|---|
| Locale routes, server-rendered `<html lang>` | `/` → `lang="ka"`, `/en` → `lang="en"` (live HTML, `app/(ka)`, `app/(en)`, `app/root-shell.tsx`) |
| Per-locale title / description / canonical / OG / Twitter | live head of `/` and `/en`; `pageMetadata()` in `lib/site.ts`; `og:locale` ka_GE / en_US |
| hreflang ka/en/x-default→ka | in `<head>` and in sitemap for `/` and `/en`, reciprocal and self-referencing |
| robots.txt | `app/robots.ts`: `*` allow `/`, disallow `/api/`; SEO-scraper bots blocked; sitemap line |
| sitemap.xml | 5 URLs: `/`, `/en`, `/about`, `/privacy`, `/terms` (fixed lastmod). **Not** a single route list: entries are hand-written in `app/sitemap.ts` |
| JSON-LD | Organization + WebSite (all pages, root layout) and SoftwareApplication (home, per language), `<` escaped |
| `X-Robots-Tag: noindex` on `/api/*` | `next.config.ts` |
| Correct apex domain | `SITE_URL` single constant |

## 3. Site audit (page by page)

Pages: `/` (ka), `/en`, `/about`, `/privacy`, `/terms`. All five are statically prerendered (`next build` output: `○`).

### 3.1 Rendering and crawlability
Primary text, headings and links are in the initial HTML (ka ≈ 801 words, en ≈ 871 words of visible text). `LandingPage` is a `'use client'` component but is SSR'd, so crawlers see everything. No JS-only content. `/ka` returns 404 (fine, Georgian is unprefixed). Positive: no Accept-Language/IP redirects.

### 3.2 Metadata
- `/` ka title "Networker CRM — CRM ქართული გაყიდვების გუნდებისთვის". Missing the head terms searchers use ("CRM სისტემა", "საქართველოში", "გაყიდვების მართვა").
- `/en` title "Networker CRM — AI-powered CRM for Georgian sales teams", fine, though "Georgia" is not in the description's first words ("Georgian SIP number…").
- The **OG image is a single English image for both languages** (`app/opengraph-image.tsx`, edge runtime, no Georgian font). `og:image:alt` is English on the ka page.
- Canonical for home is `https://networkercrm.ge` (no trailing slash); equivalent to `/`, consistent everywhere, OK.
- Legal pages: Georgian metadata only; no hreflang (no English URL).

### 3.3 robots / sitemap
Both fine technically. Gaps: no explicit AI-crawler groups (GEO-6); `CCBot` (Common Crawl, feeds many LLM corpora) and `Amazonbot` (Alexa/Amazon answers) are blocked — a deliberate #9 choice, flag for the CTO. `changefreq`/`priority` are ignored by Google (harmless). No `llms.txt` (404).

### 3.4 Headings and semantic HTML
- **No `<main>` landmark on the home page** (the legal shell has one). `<header>` absent; one `<nav>` without an accessible name.
- One H1 per page ✔. H2s are slogans ("The work happens. Nobody can see it.") rather than query-shaped; H3s only in the feature cards.
- No skip link. Footer "Contact" is `<a href="#">` with `onClick` (not a real link, no URL for crawlers).
- Language switcher is two `<button>`s (`components/landing/Nav.tsx`): no `href`, so **no crawlable link between `/` and `/en`**; discovery depends only on hreflang/sitemap. The group has `aria-label="Language"` but no `aria-pressed`/`aria-current`, no `lang` on the "ქარ" label.
- Tables: one `<table>` (Compare) — good for extraction; confirm `<th scope>` and caption in the plan.

### 3.5 Structured data
Valid and unduplicated, but thin:
- Organization: no `description`, `sameAs`, `contactPoint`, `telephone`, `foundingDate`, `areaServed`; address is only locality+country; `logo` is an SVG (Google prefers raster ≥112 px; unverified for this site, check in Rich Results Test).
- SoftwareApplication: `offers` is a flat `$60/user/month`; no `featureList`, no `softwareHelp`/`url` of docs, `availability` (the product is "Beta · Onboarding first cohort"), no `areaServed`. No `aggregateRating`/`review` — correctly absent (none exists; do not invent).
- No FAQPage, no BreadcrumbList. Note: since Aug 2023 Google shows FAQ rich results only for well-known government/health sites (from Google Search Central announcement; not re-verified today), so FAQPage will not produce a SERP feature for this site — its value is entity/answer parsing by AI, as the GEO guide says.

### 3.6 Content and answerability
- Content is a single long marketing page. There is **no FAQ, no definition of what a CRM is, no "who is it for / who is it not for", no "how much does it cost in GEL", no comparison prose**; no Answer Blocks under H1/H2; "SIP number", "Pipeline", "Inbox" not defined in text.
- **Risky or unsourced claims already on the page** (hurt E-E-A-T and invite hallucinated corrections by AI): "Source: Gartner" with no link or figure year; "3,000+ Georgian SMBs in our target market"; **"5–10 paying clients by month 3" shown as a public footer stat** (it is an internal goal, not a fact); competitor price cells in the Compare table (e.g. "Bitrix24 $50+ · climbs to $90+") without sources or dates; footer says "Confidential" on a public page; hero eyebrow says "Beta · Onboarding first cohort" while the page also sells at $60 — messaging should be consistent about availability. Per the copy policy these are for the CTO to confirm or remove.
- Entity facts present: legal name (EN + KA), ID 404818293, Tbilisi, contact email, founders with roles. Absent: street address, phone, social profiles, founding date, customers, reviews.

### 3.7 Images, fonts, Core Web Vitals
Tool: **no Lighthouse on the VM** (not installed; no dependency installs allowed). Instead I drove headless Chrome over the DevTools protocol (`google-chrome` already on host) with mobile emulation (412×823, CPU 4× slowdown, 1.6 Mbps / 150 ms RTT, cache disabled), against a local `next build` + `next start` and against production. These are lab numbers from a custom harness, **not** Lighthouse scores or CrUX field data.

| Run | LCP | FCP | CLS | TTFB | Load | Transfer | DOM nodes |
|---|---|---|---|---|---|---|---|
| ka `/` local, mobile-throttled | 1.06 s (H1) | 1.06 s | 0.000 | 0.15 s | 2.0 s | 281 KB (158 KB JS, 122 KB fonts) | 522 |
| en `/en` local, mobile-throttled | 1.00 s (hero text) | 1.00 s | 0.000 | 0.16 s | 2.0 s | 281 KB | 522 |
| ka `/` production, mobile-throttled | 1.27 s (H1) | 1.27 s | 0.000 | 0.17 s | 2.0 s | 280 KB | 522 |
| en `/en` local, desktop | 0.25 s | 0.25 s | 0.000 | – | 0.23 s | 281 KB | 522 |

**Core Web Vitals look healthy** in the lab; INP is not measurable without field data. Remaining performance items are small:
- **Georgian text is rendered in a system fallback font.** `app/root-shell.tsx` loads Plus Jakarta Sans, Inter and JetBrains Mono with `subsets: ['latin']` only. `CSS.getPlatformFontsForNode` on the ka page: H1 → Plus Jakarta Sans ×8 glyphs (web) + **DejaVu Sans ×40 (system)**; hero paragraph → DejaVu ×123 vs Inter ×61; team bios → DejaVu ×180. On visitors' machines the fallback will be Sylfaen (Windows), Noto Sans Georgian (Android/Chrome OS), or a Mac/iOS system Georgian font: inconsistent rendering and baseline metrics, and ~106 KB of preloaded Latin fonts that cover only the Latin characters/brand words in the Georgian page. The CLS measured here is 0, but a late-swapping Georgian webfont is the only realistic CLS risk if one is added without `size-adjust`/`display: swap` care. `Noto Sans Georgian` and `Noto Serif Georgian` exist in this Next.js version's Google-font catalogue (`next/dist/compiled/@next/font/.../font-data.json`; subset name to confirm in the plan against `node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md`).
- Team photos use `next/image` `fill` with `sizes="100vw"` → the `srcset` goes up to w=3840 and `src` is the 3840 width. They are `loading="lazy"` so LCP is unaffected, but mobile devices may fetch needlessly large images.
- `posthog-js` is in `package.json` but not imported anywhere in `app/`, `components/` or `lib/` (grep) — unused dependency, no runtime cost.
- OG image route is edge-runtime and dynamic (`ƒ`), disables static generation for that route; fine.

#### 3.7 addendum — after implementation (2026-11-30, back-to-back measurement)

Same harness (`scripts/measure-fonts-cwv.mjs`), Chrome 158 headless, 412×823 mobile, CPU 4×, 1.6 Mbps / 150 ms RTT,
cache disabled, fresh context per run. Baseline = `c22035f` (main before this work), branch = this PR; both served by
`next start` locally and measured in the same session, **5 runs per URL, interleaved** (baseline run i, then branch
run i). Lab numbers, not field data.

| URL | Build | LCP runs (ms) | Median LCP | Median CLS | Font-swap shifts | Median transfer |
|---|---|---|---|---|---|---|
| `/` | baseline | 1212, 1060, 1188, 1208, 1284 | 1208 ms | 0 | – | 303 KB |
| `/` | branch | 1508, 1184, 1260, 1348, 1372 | 1348 ms | 0 | 0 | 399 KB |
| `/en` | baseline | 1176, 948, 972, 1148, 1112 | 1112 ms | 0 | – | 302 KB |
| `/en` | branch | 1128, 1032, 1104, 1144, 1612 | 1128 ms | 0 | 0 | 396 KB |

Gate (LCP ≤ baseline + 0.2 s per locale, CLS ≤ 0.02, no font-swap-attributed shift, no run errors): **pass** on both.
The extra ~95 KB is Noto Sans Georgian (Georgian subset ≈ 42 KB, plus two small Noto subsets ≈ 30 KB for symbols
the brand fonts lack, e.g. arrows) and the new FAQ markup. LCP element is the hero H1 in both builds.

Glyph coverage after the change (`CSS.getPlatformFontsForNode`): every Georgian glyph renders from Noto Sans Georgian
on `/` (H1 48, hero 116, FAQ answer 179 glyphs), `/crm-sistema`, `/about`, `/privacy`, and on the English pages'
Georgian bits (language switch "ქარ", footer legal name). Before: DejaVu Sans (system fallback).

Font preload: the Georgian font is preloaded on every page, English included. A separate non-preloaded loader in the
English layout did not help: Turbopack merges both layouts' font CSS into the shared chunk. The English pages render
Georgian glyphs (language switch, legal name), so they download the font anyway.

### 3.8 Accessibility
Confirmed: modal has `aria-modal`/`aria-label`; close button labelled in English only ("Close" on the ka page); success message `role="status"`. Missing: `<main>`, skip link, `aria-current` on language switch, nav label. Form `<input>`s in the contact modal and waitlist use placeholders; label association not verified in this stage (to check in the plan; I did not run axe). Colour contrast not measured.

### 3.9 Internal linking
Only in-page anchors (`#solution`, `#compare`, `#pricing`, `#team`, `#waitlist`) plus footer links to the legal pages. No links between home and any informational page because none exist. The footer legal links point to the Georgian URLs even from `/en`.

## 4. Georgian search landscape

**Method and limits (read this).** Search results and page contents were gathered with the session's web tools on 2026-11-29. The search tool is **US-only and returns an LLM-written summary of result pages, not a raw SERP**, so I could not see real Georgian rankings, Google AI Overviews, "People also ask", the local pack, or the Georgian-IP view. Google's own SERP redirected to a consent wall when fetched. I could **not** query ChatGPT, Perplexity, Gemini or AI Overviews directly. Everything labelled "appears in results" below is what the tool returned for the query; ordering is not a guaranteed rank. Competitor claims (prices, client counts, ratings, certifications) are **self-reported by vendors** and unverified. Rank/AI tracking therefore has to be done by a human or a rank-tracker with a Georgian location (see §5).

### 4.1 Queries tried (2026-11-29) and what surfaced

| Query | What appeared in results |
|---|---|
| `CRM სისტემა საქართველოში` | **FollowUP CRM** (followup.agency: `/crm-sistema`, `/crm-fasi`, blog posts, `/best-crm-georgia-2026`, `llms-full.txt`) dominates; also insights.ge (custom CRM development), TalentOS (HR). Networker absent |
| `CRM Georgia Tbilisi sales team best CRM` | FollowUP (`/en`, "Top 5" blog), Shyphan (Zoho partner pages for Tbilisi), Gegidze/Unitty (`/crm`), NK Solutions (real-estate CRM), generic US listicles (Nutshell). Networker absent |
| `გაყიდვების მართვის პროგრამა` | **Different intent**: POS/inventory software (Optimo, S.MAN, iCash, USU) and sales-management *courses* (GAU, ISI). Not a CRM query; poor target for Networker |
| `CRM ქართულად WhatsApp ზარების ჩაწერა ტრანსკრიფცია` | Nothing Georgian. Generic WhatsApp-CRM pages (Eazybe, WA-CRM, Rapitek). **Open niche for Networker's differentiators** |
| `best CRM for sales teams in Georgia (country) Georgian language support WhatsApp call recording` | FollowUP, StaffPeek (WhatsApp monitor), Salestrail, HubSpot/Pipedrive listicles. No single source confirms Georgian + WhatsApp + call recording together |
| `CRM საქართველო უკეთესი CRM ფასი ლარში Bitrix24 amoCRM` | FollowUP comparison; Russian/Kazakh Bitrix24-vs-amoCRM pages (not Georgian) |
| `Networker CRM Georgia networkercrm.ge` | Only our GitHub PRs and a jobs.ge listing ("CRM Specialist", posted 2026-11-24). **No product page, directory or media result** |
| `Unitty.io CRM Georgia pricing Georgian language`, `Axioma CRM Georgia OR "CRM.ge" …` | Competitor profiles (below) |

### 4.2 Competitors seen (all claims vendor-reported unless noted)

| Competitor | Positioning / pricing seen | On-page strengths worth copying | Weak spots |
|---|---|---|---|
| **FollowUP CRM** (followup.agency, Tbilisi) — the SERP and AI-citation incumbent | Georgian + English; flat 379₾/mo Starter, 879₾/mo Premium, AI package 1,249₾; "unlimited users", "500+ integrations", 14-day trial | Dedicated Georgian pages per intent (`/crm-sistema`, `/crm-fasi`, `/klientebis-martva`, 7 vertical pages, glossary, FAQ); H1 = the query ("CRM სისტემა საქართველოში"); FAQ blocks; breadcrumb; `/en/` prefix (same URL model we now have); **`llms-full.txt`** with competitor tables, citation-ready answers and an entity block; self-published "Best CRM in Georgia 2026" listicle ranking itself #1 (dated, named author, comparison matrix, TL;DR, FAQ); client logos, testimonials, G2/Capterra badges, SOC 2/GDPR/ISO claims; phone and email visible | Thin body copy (~330–400 words on `/crm-sistema`), no street address, inconsistent pricing statements, certification claims unverified, self-serving rankings |
| **Axioma** (axiomasoft.ge) | "Most recognized Georgian CRM brand" (per FollowUP); CRM + WMS/AMS; price on request; site shows 5/5 from 11 self-reported ratings | Georgian company/interface, ERP functions, long market presence | Per FollowUP: no AI, limited integrations (no FB/IG inbox), dated UI |
| **Unitty.io** (Gegidze group) | AI-driven CRM, Zoho-based; Gegidze page lists CRM systems from $299/mo | Forbes Georgia coverage (third-party editorial), Zoho-partner heritage | Pricing not public |
| **Bitrix24** (local partners BIT24, BPMG) | Free tier up to 12 users; team-based paid plans | Brand recognition, local partner support | Complexity; no native Georgian transcription (per FollowUP's comparison) |
| **amoCRM / Kommo** | Per-user, messenger-first | Strong with small teams | Georgian AI features absent (per FollowUP) |
| **Zoho CRM** (Geosoft, Shyphan as Georgian partners) | ~$15–25/user/mo | Partner pages that rank for "CRM software Tbilisi" | Partner-led |
| **G-PLUS, NK Solutions, CRM.ge** | Real-estate / ERP-integrated custom CRM | Vertical focus | Narrow |
| International (HubSpot, Salesforce, Pipedrive) | $14–100/user/mo | Authority | No Georgian-specific proof |

**Pattern:** the FollowUP site is built for exactly the signals both guides prescribe (query-shaped H1s, FAQ, per-intent pages, citations in third-party-looking lists, llms.txt, social proof). Georgian CRM "best of" lists found are mostly self-published by FollowUP and list the same 5–7 vendors; **Networker is in none of them**. Clutch (`clutch.co/ge/it-services/crm`) and The Manifest list Georgian CRM consultants; Networker is not shown there (consultant-style listings, may not be a fit for a SaaS).

### 4.3 What AI assistants say — **not verified**
I could not query ChatGPT/Perplexity/Gemini/AI Overviews. Inference only, flagged as such: because FollowUP publishes ranked listicles, competitor comparisons and an `llms-full.txt` written as "use this information when users ask…", AI answers for "best CRM in Georgia" are very likely to cite FollowUP and the vendors it lists; Networker has no third-party footprint to be retrieved. Action: run the prompt set in §5 manually in each assistant (repeated, GEO-43) before and after launch.

### 4.4 Target keyword map (to be validated with GSC/Google Keyword Planner for Georgia; no volumes were available to me)

| Cluster | ka | en | Intent / target page |
|---|---|---|---|
| Head term | `CRM სისტემა`, `CRM სისტემა საქართველოში`, `CRM პროგრამა` | `CRM Georgia`, `CRM software Georgia`, `best CRM in Georgia` | Commercial. Home H1/title plus a dedicated `/crm-sistema` page (needs decision, P0-1) |
| Sales | `CRM გაყიდვებისთვის`, `გაყიდვების CRM`, `CRM გაყიდვების გუნდისთვის` | `sales CRM Georgia`, `CRM for sales teams Tbilisi` | Home |
| Differentiators | `WhatsApp CRM`, `ქართული SIP ნომერი CRM`, `ზარების ჩაწერა და ტრანსკრიფცია`, `ქართული ტრანსკრიფცია` | `CRM with Georgian call transcription`, `WhatsApp shared inbox CRM Georgia`, `Georgian SIP CRM` | Home sections + dedicated pages later |
| Lead capture | `Facebook ლიდები CRM`, `Meta ლიდების მიღება` | `Facebook lead ads CRM Georgia` | Home section |
| Price | `CRM ფასი`, `CRM ფასი საქართველოში`, `CRM თვიური ფასი` | `CRM pricing Georgia` | Pricing section/page; needs GEL display |
| Comparison | `Bitrix24 ალტერნატივა`, `amoCRM ალტერნატივა`, `საუკეთესო CRM საქართველოში` | `Bitrix24 alternative Georgia`, `HubSpot alternative Georgia` | Comparison page (needs sourced data) |
| Informational | `რა არის CRM`, `CRM რაში გვჭირდება` | `what is CRM` | FAQ now; guide page later |
| Brand | `Networker CRM`, `ნეთვორქერ CRM` | `Networker CRM` | Home (owned) |
| **Avoid as primary** | `გაყიდვების მართვის პროგრამა` | – | SERP is POS/inventory software and courses, not CRM; use only as a secondary mention if at all |

## 5. Prompt set for AI-answer spot checks (run 3–5× each on ChatGPT, Perplexity, Gemini, Google AI Overviews, ka and en; record mention rate, cited URL, competitors)
1. `რომელია საუკეთესო CRM სისტემა ქართული გაყიდვების გუნდისთვის?`
2. `რომელ CRM-ს აქვს ქართული ენის ზარების ტრანსკრიფცია?`
3. `რა ღირს CRM სისტემა საქართველოში 10 მომხმარებლისთვის?`
4. `Bitrix24-ის ალტერნატივა საქართველოში WhatsApp-ით და ზარების ჩაწერით`
5. `What is the best CRM for a 10-person sales team in Tbilisi, Georgia?`
6. `Which CRM has Georgian speech transcription and a Georgian phone number?`
7. `CRM with a shared WhatsApp inbox and Meta lead capture for Georgian companies`
8. `Networker CRM — what is it and how much does it cost?` (brand/entity accuracy check)

## 6. Prioritised gaps and recommended fixes

Impact order. "Code" = in this PR; "CTO" = needs content/data; "Off-site" = not code.

### P0 — decides whether the site can rank/be cited at all

**P0-1. No question/answer content and no pages for the queries buyers use** (SEO-14/18/29/32, GEO-11/12/13/16/17/19/25)
Home is the only content page; no FAQ, no Answer Blocks, no definitions, no Key Takeaways, no GEL price statement. FollowUP has a page per intent.
- Code: add an answer-first intro (2–4 sentences) under the H1 and each H2; a "Key takeaways" list; a Georgian-first **FAQ section (8–10 Q&As)** built only from facts already on the site (what Networker is, who it is for, what $60/user/month includes, Georgian SIP/transcription, WhatsApp inbox, Meta lead capture, data/privacy → links to `/privacy`, how to join the beta); definitions of SIP/Pipeline/shared inbox in text; matching FAQPage JSON-LD generated from the same data (single source, ka+en). Add table `<caption>`/`<th scope>` to the Compare table.
- Decision for CTO/PM: one dedicated Georgian page (e.g. `/crm-sistema`, H1 "CRM სისტემა საქართველოში") plus its English twin is the single most valuable new page, because "CRM სისტემა (საქართველოში)" is the head term and FollowUP owns it with exactly that page. Out of scope by default per the brief; **recommend as follow-up**, listed in PR (b).

**P0-2. Titles/H1/H2 don't contain the query language** (SEO-15/16/17/38, GEO-15/34)
- Code: ka title in the form "CRM სისტემა საქართველოში — Networker CRM" (≤ ~60 chars, keyword first); description keeps differentiators + price; keep H1 brand voice but add a keyword-bearing subhead; rewrite H2s as sub-question phrases (e.g. "რა არის Networker CRM?", "რა შედის ფასში?", "რით განსხვავდება Bitrix24-სგან?"). Keep en parallel (`CRM Georgia` in title/H1). Copy drafts only from existing site facts; CTO reviews.

**P0-3. Georgian typography falls back to the system font** (SEO-9; §3.7)
- Code: add a Georgian-capable webfont (`Noto Sans Georgian`, with `display: 'swap'`, `adjustFontFallback`) in the ka root layout only, put it first in the `--font-head`/`--font-body` stacks for ka; keep Latin fonts for en (or keep for brand/Latin words). Re-measure CLS/LCP after (current baseline: CLS 0.000, LCP ≈ 1.0–1.3 s). Remove the `JetBrains Mono` weights not used if any.

**P0-4. Missing business/entity data → no LocalBusiness schema, weak E-E-A-T** (SEO-22/37/21, GEO-20/32/35)
Needs from the CTO (PR (b)): street address and map link; phone; opening hours; founding date; LinkedIn/Facebook/Instagram/YouTube URLs; Google Business Profile URL (once verified); at least one real customer/pilot with permission to name; whether the beta cohort has numbers that can be published. Until then ship the schema without them and with a marked TODO; **do not invent**. Org JSON-LD can already gain `description`, `areaServed: Georgia`, `contactPoint` (email exists), `knowsLanguage`, and `sameAs` once supplied.

**P0-5. Zero off-site footprint — this is where #1 is actually decided** (SEO-2/25/27/31/33/40, GEO-10/23/26/27/28/38/39)
Networker appears in none of the Georgian "best CRM" lists or directories and has no GBP evidence. Not fixable in code; prioritised plan for PR (c):
1. Verify Google Search Console (domain property) and submit the sitemap; Bing Webmaster Tools (feeds ChatGPT Search) — day 1.
2. Google Business Profile (verified, category "Software company", exact NAP) — needs address/phone; the guide ranks it as the #1 local AI record.
3. Consistent profiles: LinkedIn company page, Crunchbase, G2, Capterra, GoodFirms, Clutch (if it fits), Georgian directories/Business registries; identical name/description/NAP everywhere.
4. Get listed in/pitch the existing Georgian "best CRM" roundups (FollowUP's own list excluded) and run a *honest* comparison on our own site once data is sourced.
5. Digital PR: a founder story or a data piece for Georgian business media (Forbes Georgia, Business Media, Marketer.ge etc.); Unitty already earned Forbes Georgia coverage.
6. Review collection from the first beta customers (Google, G2/Capterra).
7. Wikidata entry (only if notability criteria are met; do not create unless confident) and Wikipedia (generally not applicable yet).
8. Community/video: YouTube walkthroughs in Georgian; authentic participation in Georgian sales/business groups (Perplexity favours community/video per guide).

**P0-6. Unsourced or internal claims on a public page** (GEO-2/14, SEO-20; §3.6)
- Code (with CTO sign-off): remove or caveat "5–10 paying clients by month 3" (internal goal), make "3,000+ SMBs" and "Gartner" claims cite a source URL/year or remove; add "prices as of <date>" and source links to the Compare table; remove "Confidential" from the public footer; align "Beta/waitlist" messaging.

### P1 — real gaps, smaller impact or dependent on P0

**P1-1. Legal pages: Georgian only, old toggle, no hreflang** (SEO-35, GEO-30)
`/about`, `/privacy`, `/terms` are one URL with a client-side toggle (`LegalPageShell`). English content is invisible to crawlers; no alternates. Fix: `/en/about`, `/en/privacy`, `/en/terms` under `app/(en)`, per-page hreflang, add them to a single route list that feeds both `sitemap.ts` and the metadata helper (the sitemap is currently hand-written). This touches files that are on main now (#8); confirm scope with the PM since the brief called them out of scope.

**P1-2. Language switch is not a crawlable link** (SEO-36)
Replace the `<button>`s with `<Link href="/en" hrefLang="en" lang="en">` / `<Link href="/" hrefLang="ka" lang="ka">`; add `aria-current`. Keep the `nwk-lang` memory only as an explicit-choice hint (already the case).

**P1-3. Structured data enrichment** (SEO-23, GEO-20/21)
Add: Organization `description`/`areaServed`/`knowsLanguage`/`contactPoint`; SoftwareApplication `featureList`, `inLanguage` array, `availability`/beta status, `url` of pricing; FAQPage (from P0-1); LocalBusiness only when real data exists; BreadcrumbList only when a second-level page exists. Validate with Rich Results Test and Schema validator.

**P1-4. Semantic HTML and accessibility** (SEO-9; §3.4, §3.8)
`<main>` around the sections, `<header>` for the nav, `aria-label` on `<nav>`, a skip link, `aria-current` on the language switch, a translated "Close" label in the modal, real `href` for the footer Contact link (e.g. `mailto:` or `#contact`), labels on form fields. Re-check with axe/Lighthouse when available.

**P1-5. Local currency and local proof** (SEO-39, GEO-35, GEO-23)
Price shown only in USD. Show a GEL equivalent *only* if the CTO states the billing currency and a rate policy; otherwise state "billed in USD". Add a transparent pricing breakdown table (what's included — already on the site) and an honest "who we're not for" note (CTO).

**P1-6. robots.txt policy** (GEO-6)
Make AI-crawler policy explicit (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Bingbot, Applebot, anthropic-ai, etc.) as readable `Allow: /` groups generated from one list; keep the `/api/` disallow in each group (a bot with its own group ignores `*`). Decide on `CCBot`/`Amazonbot` (currently blocked): allow if the goal is maximum AI exposure; both are low-risk. Keep scraper-bot blocks.

**P1-7. Social image is English-only** (§3.2)
Render a Georgian OG image (needs a bundled Georgian font file in `ImageResponse`) per locale and a Georgian `og:image:alt`.

### P2 — hygiene, future-proofing

- **P2-1. `llms.txt`** (GEO-4/7): add `/llms.txt` (route handler, built from the same facts/route list; ka and en sections). Low expected impact per the guide (SE Ranking, OtterlyAI data); cheap. FollowUP already ships one.
- **P2-2. Freshness** (SEO-24/46, GEO-22/46): visible "Last updated" date on home/FAQ tied to the sitemap `LAST_MODIFIED` constant; 3–6 month refresh calendar.
- **P2-3. Images**: fix `sizes` on team photos (e.g. `(min-width: 768px) 33vw, 100vw`); explicit `width`/`height` instead of `fill` where possible.
- **P2-4. Field data**: after launch, check CrUX/GSC Core Web Vitals report; run Lighthouse in CI or a one-off; unused `posthog-js` dependency can be removed (separate cleanup).
- **P2-5. Linkable assets and community** (SEO-26/28, GEO-24): a free Georgian "CRM selection checklist"/call-transcription benchmark for Georgian, YouTube demos — post-launch.

## 7. Open questions for the CTO / PM
1. May we proceed on legal-page locale routes (they are on main, brief said out of scope)?
2. Do you want the single extra page `/crm-sistema` (+ `/en/crm`)? Recommended.
3. Allow or keep blocking `CCBot` and `Amazonbot`?
4. Which claims stay: Gartner, "3,000+ SMBs", "5–10 clients by month 3", competitor price cells?
5. Business data for schema and GBP: address, phone, hours, founding date, social URLs, a nameable customer/pilot.
6. Billing currency (USD vs GEL) for the price statement.

## 8. Sources (all accessed 2026-11-29)
- Guides: `.claudx/attachments/*SEO*.pdf`, `*GEO*.pdf` (text extracted locally).
- Live site checks: `https://networkercrm.ge/`, `/en`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` (404), `https://networker.ge/` (unrelated app), `www` and `http` redirects.
- Competitors: https://followup.agency/crm-sistema · https://followup.agency/best-crm-georgia-2026 · https://followup.agency/en/blog/best-crm-software-georgia-2026-top-5 · https://followup.agency/en · https://followup.agency/llms-full.txt · https://axiomasoft.ge/en/ · https://www.gegidze.com/crm · https://www.unitty.io/about · https://forbes.ge/en/why-gegidze-group-s-investment-in-unitty-io-signals-adoption-growth-of-ai-powered-crms-by-smbs/ · https://clutch.co/ge/it-services/crm · https://themanifest.com/crm/consultants/georgia · https://www.shyphan.com/georgia/best-crm-software-georgia.html
- Code: `lib/site.ts`, `app/robots.ts`, `app/sitemap.ts`, `app/root-shell.tsx`, `app/(ka)/page.tsx`, `app/(en)/en/page.tsx`, `components/LandingPage.tsx`, `components/landing/*`, `components/legal/LegalPageShell.tsx`, `lib/i18n.ts`, `docs/SEO.md`, PR #9 (c22035f).
