# SEO + AI-search (GEO) playbook — reusable, project-agnostic

How to take a server-rendered marketing site (Next.js App Router) to "rank #1 in a target country" in classic search
and in AI answer engines. Written generically: "the site", "the default locale" (served unprefixed at `/`), "the
secondary locale" (served under `/<lang>`), "the target country". Every item says how to **check** it and how to
**implement** it; items that are off-site or need business data are marked so they go to the owner, not the code.

Legend for "Type": **code** (do it in the repo) · **data** (needs facts from the business owner first) ·
**off-site** (accounts, outreach, PR) · **framing** (context, nothing to build).

## 1. Checklist

### 1a. Classic search (SEO-1 … SEO-46)

| ID | What | How to check | How to implement (Next.js App Router) | Type |
|---|---|---|---|---|
| SEO-1 | Search works in four stages: crawl, index, rank, serve; fix in that order | — | Use the stages to order the audit | framing |
| SEO-2 | Ranking priorities: topical match, backlinks, content quality; trust, click behaviour and brand multiply them | Backlink count/quality in Search Console "Links"; branded query volume | Content in code; links and brand off-site (§6) | off-site |
| SEO-3 | Judge Core Web Vitals on field data (CrUX, 28 days, p75) | Search Console CWV report, CrUX API / PageSpeed Insights "field" panel | Nothing to build; lab numbers (§4) are a proxy until field data exists | off-site |
| SEO-4 | Skip meta keywords, stuffing, paid links, chasing a perfect lab score | `grep -rn "keywords" app lib` on metadata; read copy aloud | Don't set `metadata.keywords` | code |
| SEO-5 | robots.txt allows public pages and CSS/JS, blocks traps, names the sitemap | `curl /robots.txt`; evaluate per bot (§4 RFC 9309) | `app/robots.ts` (`MetadataRoute.Robots`); never block `/_next/` | code |
| SEO-6 | XML sitemap lists only 200, canonical, indexable URLs; submit it | Fetch `/sitemap.xml`, request every `<loc>`, compare with canonicals | `app/sitemap.ts` generated from one route registry; submission in §6 | code + off-site |
| SEO-7 | LCP ≤ 2.5 s (preload hero, modern images, no render-blocking) | CDP harness / Lighthouse mobile (§4) | `next/image`, `next/font` (self-hosted, preloaded), static rendering. Check the font list per page in the harness JSON: a variable script font pulls its other subsets (symbols, math, latin-ext) for characters the brand font lacks (arrows, `−`, `★`) | code |
| SEO-8 | INP ≤ 200 ms (short tasks, few third-party scripts, small DOM) | Field data; lab: Total Blocking Time, DOM node count | Keep client components small; no unused analytics bundles | code |
| SEO-9 | CLS ≤ 0.1 (image dimensions, reserved space, font swap without shift) | Harness: layout-shift entries + sources; font-swap attribution; glyph probe per script | `next/image` with `sizes` matching the CSS grid breakpoints (a `fill` image without `sizes` defaults to `100vw` and pulls the largest srcset file); `next/font` with `display: 'swap'` (fallback metrics adjusted by default); a webfont for **every script** the page uses, added to the stacks as `var(--font-brand), var(--font-script), sans-serif` | code |
| SEO-10 | Mobile-first, HTML-first: same text/links/schema in the server HTML | `curl -A Googlebot` and grep for body copy; build output shows `○` (static) | Server components / SSR; client components still SSR their text | code |
| SEO-11 | Self-referencing canonical on every page; one URL version | Parse `<link rel=canonical>` per page; check www/http/trailing-slash redirects | `alternates.canonical` per page from the route registry; `metadataBase` once | code |
| SEO-12 | 301/308 only, no chains, no internal 404s, no soft 404s | Crawl internal links; `curl -I` redirects | Real `<a href>` everywhere; `notFound()` for missing content | code |
| SEO-13 | Look at the top-5 results to confirm intent per keyword | Manual SERP review with a target-country location | Record intent in the keyword map (§2) | framing |
| SEO-14 | Page format matches intent (informational / commercial / transactional / navigational) | Compare each target query's intent with the page type serving it | One page per intent cluster. For the head term ("<category> in <country>") a dedicated commercial-investigation page with a fixed block order: visible breadcrumb → H1 = head term → 2–4 sentence answer → key takeaways `<ul>` → definitions `<dl>` → selection criteria → how the product meets them → product-only criteria table → price (from the pricing record) → who it is for → FAQ → CTA → visible `<time dateTime>` last updated | code + data |
| SEO-15 | Unique title ~50–60 chars, primary keyword near the front | Count with `[...title].length` (code points, not UTF-16 units) | `title: { absolute }` per page from one per-locale record (e.g. `HOME_META`); keep the head term in the first ~40 chars | code |
| SEO-16 | Meta description ~140–155 chars | Same counting (`node -e` with `[...s].length`) | `description` per page and locale; interpolate the price from the pricing record, never a literal | code |
| SEO-17 | One H1; H2/H3 mapped to secondary keywords and sub-questions | Count `<h1` in server HTML; list headings | Query-shaped H2s (e.g. "<category> pricing: …", "One <category> platform: …"); keep brand voice in the H1 if needed | code |
| SEO-18 | Hub-and-spoke topic clusters with descriptive anchors | Internal-link graph from a crawl | Content modules per page; anchors use the target phrase | code + data |
| SEO-19 | Avoid cannibalisation: one URL per keyword cluster | Search Console: several URLs per query | Distinct intents per page; cross-link with the head-term anchor | code |
| SEO-20 | People-first content, E-E-A-T; no unsourced claims | Read every figure: does it have a source URL + year? | Remove or source claims; keep internal goals off public pages | code + data |
| SEO-21 | First-hand experience: original photos, data, case studies | Inventory of proof assets | Case-study pages once real customers agree | data |
| SEO-22 | Transparent authorship: people, About, Contact | About/Contact pages exist; people have profiles | About page; Organization `founder`/`Person`; `sameAs` when profiles exist | code + data |
| SEO-23 | JSON-LD: Organization, Product/SoftwareApplication, FAQPage, BreadcrumbList, LocalBusiness | validator.schema.org, Rich Results Test | One `@graph` per page with `@id` references (§5) | code |
| SEO-24 | Freshness: accurate "last updated" dates | Visible date == sitemap `<lastmod>` == schema `dateModified` | One per-locale date in the route registry, bumped only on material change | code |
| SEO-25 | Backlinks: topical fit and quality over volume | Links report; referring domains | Outreach (§6) | off-site |
| SEO-26 | Linkable assets (surveys, benchmarks, calculators, templates) | — | Build when there is real data | data |
| SEO-27 | Digital PR: data and expert commentary for press/podcasts | Mentions tracker | §6 | off-site |
| SEO-28 | Reclaim unlinked mentions and broken backlinks; 301 dead URLs | Mentions search; 404s with inbound links | Redirects in `next.config` when URLs change | off-site |
| SEO-29 | Route internal link equity from informational to commercial pages | Count `href="<page path>"` in the server HTML of the home page (e.g. FAQ answer + a contextual link under a related section) and links back from the page (CTA to signup + pricing) | Contextual links with the head-term anchor in both directions, resolved per locale by one helper | code |
| OG-1 | (not a guide item) Social cards per locale | `og:image`, `og:image:alt` (in the page's language), `twitter:image` on every page; each image URL returns 200 `image/png` | One `OG_IMAGE` record per locale feeding the metadata helper; images from a static route handler | code |
| SEO-30 | Grow branded search and CTR; no intrusive pop-ups; answer above the fold | Search Console CTR by query | Modals only on user action; answer-first hero | code |
| SEO-31 | Local pack: verified Business Profile with categories, address, hours, reviews | Maps search from the target city | §6 | off-site + data |
| SEO-32 | Local organic: a page per core service with geo terms; NAP consistency | Titles/H1 contain the country/city term | Dedicated service page; consistent NAP in footer + schema | code + data |
| SEO-33 | Citations and "best of" lists | Search "best <category> in <country>" lists | §6 | off-site |
| SEO-34 | Country signal: ccTLD, or language subfolders on a gTLD | Domain + URL structure | Locale subfolder for the secondary language; never a cookie/toggle | code |
| SEO-35 | Reciprocal hreflang with self-reference and x-default | Parse hreflang on every pair, both directions + sitemap `xhtml:link` | `alternates.languages` from the registry, plus sitemap `alternates`. Secondary pages (About, legal) need their own twin URLs too: one shared server-rendered shell taking `{ routeKey, lang, page }`, and one thin `page.tsx` per locale | code |
| SEO-36 | No forced IP/Accept-Language redirects; a crawlable language selector | `curl` with different `Accept-Language`; in the **server HTML** the switcher is `<a href="<equivalent URL>" hreflang lang>` and the current item has `aria-current` | A `LangSwitch({ routeKey, lang })` component rendering `<Link href={route.path[l]} hrefLang={l} lang={l} aria-current>` for every locale, used by every page header; no middleware redirect, no stored preference | code |
| SEO-37 | LocalBusiness JSON-LD (most specific subtype) with NAP, geo, hours, sameAs | Validator | Only with real data; otherwise Organization + TODO | data |
| SEO-38 | Native-language keyword research, not literal translation | Keyword map per locale with SERP intent notes | Per-locale copy, not machine translation | code + data |
| SEO-39 | Local proof: local currency, regulations, testimonials; no doorway pages | Price shown in local currency? | Show local currency only when billing policy is known | data |
| SEO-40 | Regional search engines where they matter | Market share for the country | Bing Webmaster at minimum (§6) | off-site |
| SEO-41 | Expect 4–12 weeks (technical) / 3–6 months (content, links) | — | Set expectations in the PR | framing |
| SEO-42 | Weekly Search Console + Bing monitoring | — | §4 cadence | off-site |
| SEO-43 | Segment by country and page type | GSC filters: country + URL regex per locale | Locale = path prefix, so a regex splits it | off-site |
| SEO-44 | Monthly "striking distance" audit (positions 4–15) | GSC queries with avg position 4–15 | Improve those pages first | off-site |
| SEO-45 | Quarterly crawl audit (broken links, orphans, duplicate titles, redirects, hreflang) | Automated check script (§4) | `seo-check` script runnable against any build | code |
| SEO-46 | Prune or refresh every 3–6 months | Content calendar | Bump `lastModified` only on real change | data |

### 1b. AI search / GEO (GEO-1 … GEO-46)

| ID | What | How to check | How to implement (Next.js App Router) | Type |
|---|---|---|---|---|
| GEO-1 | Goal: be the source AI engines retrieve, trust and cite; no guarantees | — | — | framing |
| GEO-2 | Quotations, statistics and credible citations lift visibility; stuffing hurts | Count sourced stats/quotes per page; grep the strings file for `%`, "half", "source:" and big numbers, then check the rendered HTML too | Only sourced figures with link + year; replace unsourced ones with qualitative wording; remove internal goals shown as public stats; replace a big decorative number with a non-numeric visual so the layout stays | code + data |
| GEO-3 | Classic SEO is the prerequisite (cited pages mostly rank top-10) | — | Do section 1a first | framing |
| GEO-4 | `llms.txt` is cheap but shows little measurable effect | `curl /llms.txt` | Static route handler (below) | code |
| GEO-5 | Being cited raises CTR; AI-referred visitors convert better | — | — | framing |
| GEO-6 | robots.txt must not block AI search/answer bots; list them explicitly | Effective access per bot (RFC 9309, §4) | `app/robots.ts`: `rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }, { userAgent: ALLOWED_BOTS, allow: '/', disallow: ['/api/'] }, { userAgent: BLOCKED_BOTS, disallow: '/' }]`. An array `userAgent` is emitted as **one group with several `User-Agent` lines** (valid per RFC 9309). Roster: search (Googlebot, Bingbot, Applebot, DuckDuckBot, YandexBot), AI answer (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, DuckAssistBot, MistralAI-User), AI training (GPTBot, ClaudeBot, anthropic-ai, Google-Extended, Applebot-Extended, CCBot, Amazonbot, meta-externalagent, cohere-ai). Opting out = moving a token to the block list; let the owner decide on training crawlers | code |
| GEO-7 | Optional `llms.txt`: entity summary, key facts, page list | `curl -D -` → 200 `text/plain; charset=utf-8`; contains every canonical URL; no competitor names; build table shows `○ /llms.txt` | `app/llms.txt/route.ts` (folder name is the URL) exporting `dynamic = 'force-static'` and `GET()` returning Markdown: one `#` title, `>` one-sentence summary per locale, then a `##` section per locale (key facts, page list from the registry, FAQ questions linking to `#faq`). Build it from the same records as the pages (description, pricing, FAQ) so it can't drift | code |
| GEO-8 | HTML-first: no JS-only content | `curl` vs rendered DOM text diff | Server rendering; `<details>` for FAQ instead of JS accordions | code |
| GEO-9 | HTTPS, clean URLs, self-canonical, no chains, fast mobile | §4 checks | As SEO-5/11/12/7 | code |
| GEO-10 | Submit sitemap to Google (AI Overviews) and Bing (feeds several assistants) | Search Console / Bing WMT | §6 | off-site |
| GEO-11 | Prompt-resolution content: answer full natural-language prompts | Run the prompt set (§2) | FAQ + dedicated pages per buyer question | code + data |
| GEO-12 | Answer-first: 2–4 sentence answer block under the H1 and H2s | Read the first paragraph after each heading | A `<p>` directly under each H1/H2 that answers it; in a FAQ, the first sentence of every answer answers the question on its own ("Yes. …", "<Product> costs …") | code |
| GEO-13 | Topic clusters: pillar + sub-pages for each buyer sub-question | Internal-link graph | Route registry + content modules | code + data |
| GEO-14 | Original data, verifiable stats, real examples, comparison tables | Sources present? | Comparison tables with `<caption>` (what the numbers are, "check vendors' sites"), `<th scope="col|row">`, and a source URL + checked date per cell; never copy unsourced competitor claims into FAQ, schema or llms.txt | data |
| GEO-15 | Strict heading hierarchy; H2/H3 phrased as sub-questions | Heading outline | Question-shaped H2/H3 | code |
| GEO-16 | Extractable blocks: lists, tables, key takeaways | Present in server HTML | `<ul>` takeaways, `<table>` with `<caption>` + `<th scope>`; FAQ answers as self-contained plain-text paragraphs | code |
| GEO-17 | A dedicated FAQ on every core page | FAQ section + FAQPage schema from the same data: every `acceptedAnswer.text` appears verbatim (after HTML-entity decoding) in the server HTML; `mainEntity` count matches | One content module returning `{ q, a, link? }[]` per locale → a `<section id="faq" aria-labelledby><h2>` with `<details><summary><h3>q</h3></summary><p>a</p></details>` (no JS needed, answers in the HTML) and `faqPage(items)` in the page graph. Links are stored unresolved (`{ to: routeKey, hash? }`) and resolved per locale by one helper | code |
| GEO-18 | Define industry terms in text; facts never only in images | Grep for jargon without a definition | `<dl>` definitions block | code |
| GEO-19 | No thin pages (< 250 words); core pages 500–2,000+ | Word count inside `<main>`: fetch, cut `<main>…</main>`, strip tags/entities, count tokens containing a letter (`/[\p{L}\p{N}]/u`) | Write enough real content per locale; put FAQ and CTA inside `<main>` too | code + data |
| GEO-20 | Entity clarity: same what/who/category/difference everywhere | Compare home, About, schema, external profiles | Organization `description` from the same copy | code + data |
| GEO-21 | Schema: Organization, FAQPage, Article, Product | Validator | `lib/schema`-style pure builders (§5) | code |
| GEO-22 | Freshness and proof: bylines, citations, visible "last updated" | Visible `<time dateTime>` | Date from the registry | code |
| GEO-23 | ChatGPT: Bing index, specific pricing/comparison pages, Bing WMT | Bing WMT index coverage | Pricing facts in text; §6 | code + off-site |
| GEO-24 | Perplexity: community and video sources weigh heavily | Citations in Perplexity answers | §6 | off-site |
| GEO-25 | Google AI Overviews: core SEO, E-E-A-T, answer blocks | — | As SEO + GEO-12 | code |
| GEO-26 | Off-page consensus: publications, PR, communities, review platforms | Mentions tracker | §6 | off-site |
| GEO-27 | Verified Business Profile = the main local record for assistants | Maps listing complete | §6 | off-site + data |
| GEO-28 | Verified reviews outweigh self-written copy | Review count/rating | §6; never add rating schema without real reviews | off-site |
| GEO-29 | ccTLD or subfolders to separate markets | — | As SEO-34 | code |
| GEO-30 | Reciprocal hreflang + x-default | As SEO-35 | As SEO-35 | code |
| GEO-31 | No IP auto-redirects | As SEO-36 | As SEO-36 | code |
| GEO-32 | LocalBusiness JSON-LD with full NAP, geo, hours, priceRange, sameAs | Validator | Only with real data | data |
| GEO-33 | Skip `geo.position` meta and image geo-tagging | grep | Don't add them | code |
| GEO-34 | Localise, don't translate word for word; research native prompts | Native-speaker review | Per-locale copy + keyword map | code + data |
| GEO-35 | Local proof: local currency, service area, local case studies, visible address/phone | Visible on the page? | `areaServed` in schema; NAP when known | data |
| GEO-36 | No doorway city pages | — | One page per real intent | code |
| GEO-37 | Identical entity facts across languages | Diff facts in both locales | One data source per fact (e.g. a pricing record) feeding every surface | code |
| GEO-38 | Identical NAP and description across directories | Spreadsheet of profiles | §6 | off-site |
| GEO-39 | Local and regional media mentions (even unlinked) | Mentions tracker | §6 | off-site |
| GEO-40 | Regional engines if they have real share | Market-share data | §6 | off-site |
| GEO-41 | Case studies show what works (framing) | — | — | framing |
| GEO-42 | Fixed prompt set (15–30 prompts, ~23 words, each locale, with country/city) | Prompt list exists | §2 | off-site |
| GEO-43 | Track recommendation rate over repeated runs per engine; never judge on one run | Tracking sheet | §4, §6 | off-site |
| GEO-44 | Reverse-engineer citation gaps from competitors' footnotes | Sources cited in answers | §6 | off-site |
| GEO-45 | Filter analytics by country and locale subfolder | GSC/GA4 filters | Locale is a path prefix | off-site |
| GEO-46 | Quarterly refresh of stats, dates, case studies, profiles | Calendar | Registry dates | data |

## 2. Research method

**Site audit.**
1. Page inventory from the build output (`next build` route table: `○` static, `ƒ` dynamic).
2. Raw HTML as a crawler sees it: `curl -sA "Mozilla/5.0 (compatible; Googlebot/2.1)" URL`. Extract `<html lang>`, title,
   description, canonical, hreflang, OG/Twitter, JSON-LD (`<script type="application/ld+json">`), heading outline and
   visible word count. Never trust the browser's rendered DOM for this.
3. Live production checks: robots.txt, sitemap, redirects (`curl -I` for `www`, `http`, trailing slash), `/llms.txt`.
4. Fonts and rendering: which fonts actually render each script (§4 glyph probe).

**Local keyword and competitor research.**
1. Seed list per locale (native terms, not translations), including price, comparison and informational variants.
2. For each query, check the top results for intent (SERP type: product pages, listicles, courses, POS software …).
   Drop queries whose SERP intent doesn't match the product, even if the words look right.
3. Competitor teardown: H1, URL slug, title, FAQ, schema, `llms.txt`, word count, proof (logos, reviews, badges),
   and which "best of" lists they appear in.

**AI answers.** Use a fixed prompt set per locale (8–30 prompts, natural-language, with country/city), run each 3–5 times
per engine, record mention, position, cited URLs and competitors. Limits met in practice: no direct assistant access
from the build machine; a region-locked search tool returns summaries rather than SERPs; Google's SERP may hit a consent
wall when fetched. State these limits in the report and hand the prompt set to a human.

**Commands that worked.**
- `npm run build` foreground, then `npx next start -p <free port> &` and poll `/robots.txt`; kill the process
  group afterwards. `next build` can fail transiently on `next/font/google` downloads — retry once.
- Head extraction: `curl -s URL | grep -oE '<link rel="(canonical|alternate)"[^>]*>|<meta (property|name)="(og:[^"]*|twitter:image)"[^>]*>'`.
- Lengths in code points: `node -e 'console.log([..."…"].length)'`.
- Name/claim guards: `grep -rnE "<pattern>" <dirs>; test $? -eq 1` (exit 2 = error, never "clean").

**Tools that worked / failed.**
- PDFs without poppler: a small Python parser that decodes text streams via the fonts' ToUnicode maps.
- No Lighthouse and no installs: headless Chrome over CDP (`scripts/measure-fonts-cwv.mjs`) with mobile emulation.
- Font fallback: `CSS.getPlatformFontsForNode` reports the real platform font per glyph run.
- `rg` may be missing: use `grep -rnE`, and treat exit code 2 as an error, never as "no matches".

## 3. Stages and roles

| Stage | Produces | Who | Hands off |
|---|---|---|---|
| Research | Checklists from the guides, page-by-page audit, keyword/competitor map, prioritised gaps | Researcher | Report in `docs/seo/` |
| Spec | Requirements mapped to checklist IDs, architecture, copy rules, claims table | Planner (+ independent review) | Spec |
| Plan | Ordered tasks, each buildable on its own, with acceptance checks | Planner (+ review) | Plan |
| Execute | Small commits per task; checks per task; playbook updated per task | Executor | Execute notes, PR text |
| Verify | Automated seo-check, CWV/glyph measurement, validators, copy review against sources | Tester / reviewer | Report |
| Ship | PR with (a) what changed, (b) data needed, (c) off-site plan, (d) keywords + measurement | Shipper; business owner reviews copy | Merged PR, off-site checklist |

## 4. Verification and measurement

- **Server procedure**: build in the foreground, start on a free port, wait for `/robots.txt`, run checks, stop.
- **CDP harness** (`node scripts/measure-fonts-cwv.mjs`):
  - CWV: `--base URL --urls / /<lang> --runs 5 --json a.json --md a.md`; 412×823, CPU 4×, 1.6 Mbps/150 ms,
    cache off, fresh context per run; observers installed before navigation; stop at load + 5 s quiet (20 s cap).
    A run without LCP, or a non-HTML document, is an error (negative control: `/robots.txt` and an empty `data:` page).
  - Glyphs: `--glyphs samples.json`; probes only the non-Latin runs (joined without spaces, or the spaces' Latin
    font pollutes the result); waits ~1.5 s for hydration before inserting the probe node, or React may drop it.
  - Preload: `--preload /a /b [--css-grep TEXT]`.
- **Structured data**: validate each page type's JSON-LD with validator.schema.org (scriptable:
  `curl -X POST https://validator.schema.org/validate --data-urlencode "html@page-ld.html"`, strip the `)]}'` prefix,
  read `totalNumErrors` / `totalNumWarnings`) and paste the main pages into the Rich Results Test by hand. Before that, check locally that every page has **exactly one**
  `application/ld+json` block, that it parses, and which node types it carries (a 10-line Node script: fetch, regex
  the script tags, `JSON.parse`, list `@graph[].@type`). Keep a node-type table per page type and assert it.
- **Automated check** (`npm run seo:verify` = build with one retry → `next start` on a free port → wait for
  `/robots.txt` → `node scripts/seo-check.mjs --base http://localhost:PORT` → stop; exit code propagated). The
  checker has **its own hard-coded expectations** (locale pair table, JSON-LD node types per page type, crawler
  rosters, public origin), never imported from the app, so a page dropped from the registry is caught. Checks:
  1. per page × locale: 200, `<html lang>`, exactly one `<h1`, self canonical, exactly one hreflang per ka/en/x-default
     equal to the pair table, exactly one JSON-LD block that parses with the required `@type`s, breadcrumb item URLs;
  2. language switch: `<a href=<other locale path> hreflang lang>` and the current item with `aria-current`;
  3. sitemap: `<loc>` set equals the expected URLs; each `<url>` has one `xhtml:link` per locale + x-default, `<lastmod>`;
  4. OG: `og:image`, `og:image:alt` (in the page's script), `twitter:image`; image origin = public origin; each image
     fetched as pathname against the local base → 200 `image/png`;
  5. robots.txt effective access per bot (RFC 9309 rules below) for every roster token + an unknown bot, and the
     `Sitemap:` line;
  6. `llms.txt`: 200 `text/plain`, lists every URL, contains the price, no competitor names;
  7. no wrong/legacy domain in any fetched body;
  8. FAQPage `mainEntity` count, Offer price/currency, price visible on key pages, no competitor names in FAQ/product
     schema.
  **Negative controls** prove the checker bites: change one locale path in the registry (fails on canonical,
  hreflang, switch, breadcrumb, sitemap, llms.txt), move one AI bot to the block list (fails on robots). Removing a
  registry entry outright fails the build when pages look routes up through a throwing `route(key)`. Never commit the
  mutations. Quick manual checks:
  - `curl -s $BASE/sitemap.xml | grep -c "<loc>"` equals pages × locales;
    `grep -o 'hreflang="[^"]*"' | sort | uniq -c` shows the same count for every locale and `x-default`.
  - Per page: `curl -s $BASE/path | grep -oE '<link rel="(canonical|alternate)"[^>]*>'` — canonical is the page
    itself, the alternates are absolute and identical on both pages of a pair.
  - Next.js renders the attribute as `hrefLang` (camel case) in the HTML; parsers must match it case-insensitively.
- **robots.txt semantics (RFC 9309)** used by the checker: a crawler picks the group(s) whose `User-agent` line
  equals its product token (case-insensitive, exact token, not a substring of the full UA string); if several groups
  match, their rules are combined; the `*` group applies **only** when no named group matches. Within the rules, the
  longest matching path wins, and `Allow` wins a tie of equal length. Consequence: a bot listed in an explicit
  group does not inherit `Disallow: /api/` from `*`; repeat it.
- **Lighthouse**, when available: mobile preset, 3+ runs, median.
- **Before/after CWV procedure** (the gate used for font or layout changes):
  1. `git worktree add --detach <scratch>/baseline <base commit>`; `cp -al node_modules <scratch>/baseline/` (hard
     links, fast; fall back to `cp -r`); build there.
  2. Build the branch. Start both with `next start` on two free ports.
  3. Interleave: for i in 1..5, run the harness with `--runs 1` on the baseline, then on the branch, for each locale
     home URL (baseline with `--no-font-check` if it has no script webfont yet). Aggregate medians.
  4. Gate: median LCP(branch) ≤ median LCP(baseline) + 0.2 s per locale; median CLS ≤ 0.02; no layout shift within
     500 ms after the script font's `responseEnd`; no run errors. Also compare transfer bytes and the font list.
  5. Re-run the glyph probe and the preload check on the final tree; remove the baseline worktree.
- **Dates**: `git log --format='%h %ad' --date=format:%F -- <content files>` per locale page and compare with the
  registry; only material changes (visible text, title, description of that locale) move a date.

## 5. Lessons and pitfalls

- **Per-locale `<html lang>`** needs one root layout per locale (route groups `app/(default)/layout.tsx`,
  `app/(xx)/xx/layout.tsx`); the root `app/layout.tsx` can't know the locale of a static page.
- **Latin-only font subsets** leave every non-Latin character on a system fallback font (inconsistent rendering, a
  hidden CLS risk). Load a font with the right script subset and measure with the glyph probe.
- **Client-side language toggles** (state/localStorage on one URL) hide a whole language from crawlers and make
  hreflang impossible. Each language needs its own URL, server-rendered.
- **Next.js replaces nested metadata objects** (`openGraph`, `alternates`, `twitter`) instead of merging them; build
  the complete object in one helper and use it on every page.
- **Never redirect bots on Accept-Language or IP**: crawlers mostly send `en-US` from one country, so the default
  locale would vanish from the index.
- **FAQPage rich results** are restricted to well-known government/health sites; FAQPage is still worth it for AI and
  entity parsing, not for a SERP feature.
- **Cannibalisation between home and a head-term page**: give them distinct intents (home = product/brand + the
  sales-team phrase; head-term page = "what is it / how to choose" commercial investigation), link home → page with
  the head-term anchor and page → home pricing/signup. Keep competitor claims off the new page entirely.
- **Keep currency literals out of content modules**: build price sentences by calling the pricing formatter
  (string concatenation, no template literals), so a `grep '\$'` on the content file stays a valid guard.
- **FAQ copy from facts only**: write every answer from strings already on the site (features, pricing record, team,
  privacy policy) and re-read it against the source; paraphrases drift (e.g. "credentials are encrypted" becoming
  "data is encrypted"). Define jargon inline in parentheses. No competitor names in FAQ text or FAQPage.
- **One pricing record with tokens, never literals**: strings carry `{amount}`, `{price}`, `{priceLine}` and the
  translation function resolves them from the record; components render amount/included/add-ons from it too. A
  grep for the literal (`\$ ?<n>|\b<n>\b` minus the record file) must come back with no price usages. Watch the
  wording: "all features included" is fine next to separately priced add-ons, "everything included"/"no add-ons" is
  a contradiction.
- **Per-locale social images**: the image renderer has no non-Latin glyphs, so bundle a static TTF of the script font
  (OFL; keep its licence next to it, e.g. `assets/fonts/`) and pass it in `fonts`; missing Latin glyphs fall back to
  the renderer's default font. Render at build time (Node runtime, `readFile(join(process.cwd(), …))`) so the font
  file isn't needed at runtime in a standalone build.
- **`opengraph-image` files inside route groups get a hashed URL** (`/opengraph-image-35ze1d`), so a metadata record
  that names the image URL breaks (404). Use a static route handler at a stable path instead
  (`app/og/[lang]/route.tsx` with `generateStaticParams`, `dynamic = 'force-static'`, `dynamicParams = false`), set
  `openGraph.images`/`twitter.images` explicitly on every page, and fetch every advertised image URL in the checks.
- **`ImageResponse` (satori) needs one text child per `<div>`**: `text {expr}` is two children and fails at request
  time ("Expected <div> to have explicit display: flex"), while the build passes. Use one template string, and fetch
  the image after every change.
- **JSON-LD as one `@graph` per page**: pure builder functions (organization, website, webPage, product, faqPage,
  breadcrumbList) + one server component that serialises `{"@context", "@graph"}` with `<` escaped as `\u003c`.
  Nodes reference each other by `@id` (`<origin>/#organization`, `<url>#webpage`, `<url>#breadcrumb`). Emitting the
  site-wide nodes from the root layout *and* page nodes from the page gives disconnected blocks; emit everything from
  the page. Prices come from the same record as the visible price; `priceCurrency` must match the visible currency.
  Leave out fields you can't back with visible facts (availability, ratings, address) rather than guessing.
- **An in-page language toggle hides a whole language**: secondary pages that switch language with client state
  serve only the default language to crawlers. Every locale gets its own URL, even for legal pages; their shell
  becomes a server component (no `'use client'`, no storage reads, no hydration mismatch).
- **Never use a stored-preference redirect for language** (localStorage/cookie → `router.replace`): it hides
  the page a link pointed to, can loop with crawlers that keep storage, and makes the URL no longer decide the
  language. Links to the equivalent URL are enough.
- **Semantic shell**: a skip link as the first focusable element → `<header><nav aria-label>` → `<main id="main">`
  → `<footer>`. Footer "Contact" should be a real `mailto:` (or page) URL; on pages with a contact form, intercept the
  click to open the form, but keep the URL for crawlers and no-JS users. Verify the interception with a CDP click
  test (modal appears, `location.href` unchanged).
- **Non-Latin script fonts with `next/font/google`**: `subsets` only controls what is *preloaded*; the generated
  CSS declares every subset with its `unicode-range`. Put the brand (Latin-subset) font first and the script font
  second in each stack; ranges barely overlap, so Latin keeps the brand font and the script gets a real webfont.
  Omit `weight` for a variable font. Expose stacks as custom properties on `:root` (`--ff-head` etc.) and replace
  the direct `var(--font-x)` usages, including inline styles.
- **Per-layout font preload doesn't split under Turbopack with several root layouts**: two loaders of the same
  family (one `preload: true`, one `false`) end up in the shared CSS chunk and both layouts preload it. If the
  secondary-locale pages render a few script glyphs anyway (language switch label, legal name), one shared loader
  is simpler and costs nothing extra — the file is downloaded either way. Verify preloads per URL from the server HTML
  (`<link rel="preload" as="font">`) and in `.next/server/next-font-manifest.json`.
- **Keep the site origin in a dependency-free module** (`lib/origin`): routes, metadata and schema all import it,
  and putting it in the metadata module creates import cycles once the route registry needs it too.
- **One route registry** (paths per locale, per-locale last-modified date, title, parent) drives canonical,
  hreflang, sitemap, breadcrumbs, the language switch and `llms.txt`; a new page is one entry + one page file per
  locale. Hand-written sitemaps drift.
- **Name guards with substring greps bite**: a guard against a person's name also matches ordinary words that contain
  it (a short first name hidden inside a common English word). Reword, or use word boundaries.
- **Measure what an added webfont really costs**: a variable script font from Google Fonts adds its script subset
  (tens of KB) *and* small symbol/math subsets for characters the brand fonts lack. In practice the LCP delta was
  within noise (~0.1 s on a throttled mobile profile) and CLS stayed 0 with `display: swap` + adjusted fallback.
- **Development builds can fail on transient font downloads** (`next/font/google` fetches at build time); re-run once
  before debugging.

## 6. Owner and off-site template

Fill in before (or alongside) the code work; each line unlocks a code item.

- **Business data (NAP)**: legal name, brand name, street address + map link, phone, opening hours, founding date,
  service area, logo (square raster ≥ 112 px).
- **Profiles (`sameAs`)**: LinkedIn company page, Facebook, Instagram, YouTube, X, Crunchbase, G2/Capterra.
- **Proof**: nameable customers with permission, case-study numbers with source, reviews (never invent; no rating
  schema until real reviews exist).
- **Pricing**: billing currency, whether a beta price is current or planned, local-currency policy.
- **Claims**: for every figure on the site, a source URL + year, or remove it.
- **Day 1**: Google Search Console (domain property), submit the sitemap, inspect key URLs; Bing Webmaster Tools
  (import from GSC); optional IndexNow.
- **Business Profile**: verified, most specific category, NAP identical to the site.
- **Directories and lists**: national business directories, software directories, existing "best <category> in
  <country>" roundups; identical name/description everywhere.
- **PR and community**: founder or data story for national business media; video walkthroughs in the default
  language; honest participation in local professional communities.
- **Wikidata/Wikipedia**: only once notability criteria are met.
- **AI-citation tracking sheet**: prompt × engine × run → mentioned (y/n), position, cited URLs, competitors named.
- **Cadence**: weekly GSC/Bing; monthly striking-distance and AI prompt runs; quarterly crawl audit and content refresh.
