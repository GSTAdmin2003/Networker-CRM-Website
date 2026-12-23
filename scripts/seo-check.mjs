#!/usr/bin/env node
/**
 * SEO/GEO checks against a running build (`next start`). No dependencies.
 *
 *   node scripts/seo-check.mjs --base http://localhost:3000
 *
 * The expectations below are hard-coded ON PURPOSE, independent of the app's
 * route registry: if a page disappears from `lib/routes.ts`, this script must
 * notice. Update them deliberately when the site gains a page.
 * Prints PASS/FAIL per check; exit code 1 on any failure.
 */

const args = process.argv.slice(2)
const base = (args[args.indexOf('--base') + 1] || '').replace(/\/$/, '')
if (!args.includes('--base') || !base) {
  console.error('usage: seo-check.mjs --base http://localhost:PORT')
  process.exit(2)
}

// ---------- independent expectations ----------
const ORIGIN = 'https://networkercrm.ge'
const PAIRS = {
  home: { ka: '/', en: '/en' },
  crm: { ka: '/crm-sistema', en: '/en/crm-system' },
  about: { ka: '/about', en: '/en/about' },
  privacy: { ka: '/privacy', en: '/en/privacy' },
  terms: { ka: '/terms', en: '/en/terms' },
}
const NODE_TYPES = {
  home: ['Organization', 'WebSite', 'WebPage', 'SoftwareApplication', 'FAQPage'],
  crm: ['Organization', 'WebSite', 'WebPage', 'BreadcrumbList', 'FAQPage'],
  about: ['Organization', 'WebSite', 'WebPage', 'BreadcrumbList'],
  privacy: ['Organization', 'WebSite', 'WebPage', 'BreadcrumbList'],
  terms: ['Organization', 'WebSite', 'WebPage', 'BreadcrumbList'],
}
const ALLOW_ROSTER = [
  'Googlebot', 'Bingbot', 'Applebot', 'DuckDuckBot', 'YandexBot',
  'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User',
  'DuckAssistBot', 'MistralAI-User',
  'GPTBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Amazonbot',
  'meta-externalagent', 'cohere-ai',
]
const BLOCK_ROSTER = [
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'BLEXBot', 'DataForSeoBot', 'serpstatbot', 'MegaIndex',
  'Barkrowler', 'PetalBot', 'Bytespider', 'ImagesiftBot',
]
const COMPETITORS = /Bitrix24|Bitrix|HubSpot|Salesforce|Zoho/i
// The site publishes no price (pricing is quoted on a demo): no old $60 figure, no per-user-per-month wording.
const PRICE_TEXT = /\$60\b|per user per month|\/ ?user ?\/ ?month|მომხმარებელი \/ თვე|მომხმარებელზე \/ თვეში/i
const GEORGIAN = /[Ⴀ-ჿᲐ-Ჿⴀ-⴯]/

const abs = (path) => (path === '/' ? ORIGIN : ORIGIN + path)
const other = (lang) => (lang === 'ka' ? 'en' : 'ka')

// ---------- reporting ----------
let failures = 0
let passes = 0
function check(name, ok, detail = '') {
  if (ok) passes++
  else failures++
  if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

// ---------- helpers ----------
const bodies = []
async function get(path) {
  const res = await fetch(base + path, { redirect: 'manual' })
  const type = res.headers.get('content-type') || ''
  const text = type.startsWith('image/') ? '' : await res.text()
  if (text) bodies.push([path, text])
  return { status: res.status, type, text }
}
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]
const tags = (html, re) => [...html.matchAll(re)].map((m) => m[0])
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

// ---------- 1, 2, 4, 8: pages ----------
const pageGraphs = {}
for (const [key, pair] of Object.entries(PAIRS)) {
  for (const lang of ['ka', 'en']) {
    const path = pair[lang]
    const id = `${path} (${key}/${lang})`
    const { status, text: html } = await get(path)
    check(`${id} status 200`, status === 200, String(status))
    if (status !== 200) continue
    const head = html.split('</head>')[0]

    check(`${id} html lang`, html.match(/<html[^>]*\slang="([^"]*)"/)?.[1] === lang)
    check(`${id} exactly one h1`, (html.match(/<h1[\s>]/g) || []).length === 1)

    const canon = tags(head, /<link[^>]*rel="canonical"[^>]*>/g).map((t) => attr(t, 'href'))
    check(`${id} canonical`, canon.length === 1 && canon[0] === abs(path), canon.join(','))

    const alts = tags(head, /<link[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*>/gi)
    for (const [hl, want] of [['ka', abs(pair.ka)], ['en', abs(pair.en)], ['x-default', abs(pair.ka)]]) {
      const hits = alts.filter((t) => attr(t, 'hreflang') === hl).map((t) => attr(t, 'href'))
      check(`${id} hreflang ${hl}`, hits.length === 1 && hits[0] === want, hits.join(','))
    }

    // JSON-LD: exactly one block, parses, has @graph with the required node types
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1])
    check(`${id} exactly one JSON-LD block`, blocks.length === 1, String(blocks.length))
    let graph = []
    try {
      graph = JSON.parse(blocks[0])['@graph'] || []
    } catch {
      check(`${id} JSON-LD parses`, false)
    }
    pageGraphs[path] = graph
    const types = graph.map((n) => n['@type'])
    for (const t of NODE_TYPES[key]) check(`${id} JSON-LD has ${t}`, types.includes(t))
    if (key !== 'home') {
      const bc = graph.find((n) => n['@type'] === 'BreadcrumbList')
      const items = (bc?.itemListElement || []).map((i) => i.item)
      check(`${id} breadcrumb URLs`, JSON.stringify(items) === JSON.stringify([abs(PAIRS.home[lang]), abs(path)]), items.join(' > '))
    }

    // 2. language switch: link to the other locale's equivalent, current item marked
    const anchors = tags(html, /<a\s[^>]*>/g)
    const toOther = anchors.find((t) => attr(t, 'href') === pair[other(lang)] && attr(t, 'hreflang') === other(lang))
    check(`${id} switch links to ${pair[other(lang)]}`, !!toOther && attr(toOther, 'lang') === other(lang))
    const current = anchors.find((t) => attr(t, 'href') === path && attr(t, 'hreflang') === lang)
    check(`${id} switch marks current`, !!current && /aria-current="(true|page)"/.test(current))

    // 4. OG / Twitter
    const meta = (prop) => tags(head, /<meta[^>]*>/g).find((t) => attr(t, 'property') === prop || attr(t, 'name') === prop)
    const ogImage = meta('og:image') && attr(meta('og:image'), 'content')
    const ogAlt = meta('og:image:alt') && decode(attr(meta('og:image:alt'), 'content'))
    const twImage = meta('twitter:image') && attr(meta('twitter:image'), 'content')
    check(`${id} og:image + alt + twitter:image`, !!(ogImage && ogAlt && twImage))
    check(`${id} og:image:alt language`, !!ogAlt && (lang === 'ka' ? GEORGIAN.test(ogAlt) : !GEORGIAN.test(ogAlt)), ogAlt)
    for (const img of [ogImage, twImage].filter(Boolean)) {
      const u = new URL(img)
      check(`${id} image origin ${img}`, u.origin === ORIGIN)
      const res = await fetch(base + u.pathname + u.search)
      check(`${id} image ${u.pathname} 200 png`, res.status === 200 && res.headers.get('content-type') === 'image/png', `${res.status} ${res.headers.get('content-type')}`)
      await res.arrayBuffer()
    }
  }
}

// 8. FAQ, no published price, Book a demo
for (const path of ['/', '/en']) {
  const faq = pageGraphs[path]?.find((n) => n['@type'] === 'FAQPage')
  check(`${path} FAQPage has 10 questions`, faq?.mainEntity?.length === 10, String(faq?.mainEntity?.length))
  const app = pageGraphs[path]?.find((n) => n['@type'] === 'SoftwareApplication')
  check(`${path} SoftwareApplication present without Offer`, !!app && !('offers' in app), JSON.stringify(app?.offers))
  const html = bodies.find(([p]) => p === path)?.[1] || ''
  check(`${path} Book a demo section #demo, no #pricing`, html.includes('id="demo"') && !html.includes('id="pricing"'))
  // every Question has its own @id whose fragment exists as an element id on the page
  const qIds = (faq?.mainEntity || []).map((q) => q['@id'])
  check(`${path} FAQ Question @ids distinct`, qIds.length > 0 && new Set(qIds).size === qIds.length, qIds.join(' '))
  for (const qid of qIds) {
    const frag = String(qid).split('#')[1]
    check(`${path} FAQ anchor #${frag} on page`, String(qid).startsWith(abs(path) + '#') && html.includes(`id="${frag}"`), qid)
  }
}
for (const [path, graph] of Object.entries(pageGraphs)) {
  const text = JSON.stringify(graph.filter((n) => n['@type'] === 'FAQPage' || n['@type'] === 'SoftwareApplication'))
  check(`${path} no competitor names in FAQPage/SoftwareApplication`, !COMPETITORS.test(text))
}
for (const path of ['/', '/en', '/crm-sistema', '/en/crm-system']) {
  const html = bodies.find(([p]) => p === path)?.[1] || ''
  check(`${path} publishes no price`, !PRICE_TEXT.test(html), (html.match(PRICE_TEXT) || [''])[0])
}

// ---------- 3: sitemap ----------
{
  const { status, text } = await get('/sitemap.xml')
  check('sitemap 200', status === 200)
  const urls = [...text.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1])
  const locs = urls.map((u) => u.match(/<loc>([^<]*)<\/loc>/)?.[1])
  const expected = Object.values(PAIRS).flatMap((p) => [abs(p.ka), abs(p.en)])
  check('sitemap <loc> set equals the expected pages', JSON.stringify([...locs].sort()) === JSON.stringify([...expected].sort()),
    `missing: ${expected.filter((e) => !locs.includes(e)).join(' ')} extra: ${locs.filter((l) => !expected.includes(l)).join(' ')}`)
  for (const u of urls) {
    const loc = u.match(/<loc>([^<]*)<\/loc>/)?.[1]
    const pair = Object.values(PAIRS).find((p) => abs(p.ka) === loc || abs(p.en) === loc)
    if (!pair) continue
    const links = [...u.matchAll(/<xhtml:link[^>]*>/g)].map((m) => m[0])
    for (const [hl, want] of [['ka', abs(pair.ka)], ['en', abs(pair.en)], ['x-default', abs(pair.ka)]]) {
      const hits = links.filter((l) => attr(l, 'hreflang') === hl).map((l) => attr(l, 'href'))
      check(`sitemap ${loc} alternate ${hl}`, hits.length === 1 && hits[0] === want, hits.join(','))
    }
    check(`sitemap ${loc} lastmod`, /<lastmod>[^<]+<\/lastmod>/.test(u))
  }
}

// ---------- 5: robots.txt (RFC 9309) ----------
function parseRobots(txt) {
  const groups = []
  let cur = null
  let lastWasAgent = false
  const sitemaps = []
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/)
    if (!m) continue
    const field = m[1].toLowerCase()
    const value = m[2].trim()
    if (field === 'user-agent') {
      if (!cur || !lastWasAgent) groups.push((cur = { agents: [], rules: [] }))
      cur.agents.push(value.toLowerCase())
      lastWasAgent = true
    } else if (field === 'allow' || field === 'disallow') {
      if (cur) cur.rules.push({ allow: field === 'allow', path: value })
      lastWasAgent = false
    } else if (field === 'sitemap') {
      sitemaps.push(value)
    } else {
      lastWasAgent = false
    }
  }
  return { groups, sitemaps }
}
function allowed(robots, token, path) {
  const t = token.toLowerCase()
  let matching = robots.groups.filter((g) => g.agents.includes(t))
  if (!matching.length) matching = robots.groups.filter((g) => g.agents.includes('*'))
  const rules = matching.flatMap((g) => g.rules).filter((r) => r.path !== '')
  let best = null
  for (const r of rules) {
    if (!path.startsWith(r.path)) continue
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r
  }
  return best ? best.allow : true
}
{
  const { status, text } = await get('/robots.txt')
  check('robots.txt 200', status === 200)
  const robots = parseRobots(text)
  for (const bot of ALLOW_ROSTER) {
    check(`robots ${bot} may crawl /`, allowed(robots, bot, '/'))
    check(`robots ${bot} may crawl /crm-sistema`, allowed(robots, bot, '/crm-sistema'))
    check(`robots ${bot} may not crawl /api/contact`, !allowed(robots, bot, '/api/contact'))
  }
  for (const bot of BLOCK_ROSTER) check(`robots ${bot} blocked from /`, !allowed(robots, bot, '/'))
  check('robots unknown bot may crawl /', allowed(robots, 'SomeNewBot', '/'))
  check('robots unknown bot may not crawl /api/contact', !allowed(robots, 'SomeNewBot', '/api/contact'))
  check('robots Sitemap line', robots.sitemaps.length === 1 && robots.sitemaps[0] === `${ORIGIN}/sitemap.xml`, robots.sitemaps.join(','))
}

// ---------- 6: llms.txt ----------
{
  const { status, type, text } = await get('/llms.txt')
  check('llms.txt 200 text/plain', status === 200 && type.startsWith('text/plain'), `${status} ${type}`)
  for (const p of Object.values(PAIRS).flatMap((x) => [x.ka, x.en])) check(`llms.txt lists ${abs(p)}`, text.includes(`(${abs(p)})`))
  check('llms.txt publishes no price', !PRICE_TEXT.test(text), (text.match(PRICE_TEXT) || [''])[0])
  // each FAQ entry links to its own item anchor (faq-1..n), never the shared #faq
  for (const p of [PAIRS.home.ka, PAIRS.home.en]) {
    const prefix = p === '/' ? `${ORIGIN}/#faq` : `${abs(p)}#faq`
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((u) => u.startsWith(prefix))
    check(`llms.txt ${p} FAQ links per item`, links.length === 10 && new Set(links).size === 10 && links.every((u) => /#faq-\d+$/.test(u)), links.join(' '))
  }
  check('llms.txt no competitor names', !COMPETITORS.test(text))
}

// ---------- 7: wrong domain ----------
for (const [path, body] of bodies) {
  check(`${path} no bare networker.ge`, !/(?<![a-z])networker\.ge/.test(body))
}

console.log(`\n${passes} passed, ${failures} failed`)
process.exit(failures ? 1 : 0)
