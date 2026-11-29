#!/usr/bin/env node
/**
 * Font + Core Web Vitals measurement harness. No dependencies: Node 22's global
 * WebSocket/fetch drive headless Chrome over the DevTools protocol (CDP).
 *
 * Modes (combine as needed; exit code 1 if anything fails):
 *
 *   CWV      --base URL --urls / /en [--runs 5] --json out.json --md out.md [--no-font-check]
 *            Mobile emulation (412x823, CPU 4x, 1.6 Mbps / 150 ms RTT, cache off,
 *            fresh browser context per run). Records LCP, CLS, every layout shift,
 *            font resource timings and transfer bytes; medians per URL.
 *            A run errors when no LCP entry exists, and (unless --no-font-check)
 *            when a `lang="ka"` page loaded no Georgian webfont.
 *
 *   Glyphs   --base URL --glyphs samples.json
 *            samples.json = [{ "url": "/", "selector": "h1", "openDetails": true? }]
 *            Every Georgian glyph of the element must be rendered from a font whose
 *            platform family matches /Noto Sans Georgian/ (CSS.getPlatformFontsForNode).
 *
 *   Preload  --base URL --preload /a /b [--css-grep PATTERN]
 *            Lists `<link rel="preload" as="font">` hrefs in the server HTML and,
 *            with --css-grep, whether the page's linked CSS contains PATTERN.
 *            Prints JSON to stdout (data only, no pass/fail).
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// ---------- args ----------
function parseArgs(argv) {
  const out = { urls: [], preload: [], runs: 5, fontCheck: true }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const takeList = () => {
      const list = []
      while (argv[i + 1] && !argv[i + 1].startsWith('--')) list.push(argv[++i])
      return list
    }
    if (a === '--base') out.base = argv[++i].replace(/\/$/, '')
    else if (a === '--urls') out.urls = takeList()
    else if (a === '--runs') out.runs = Number(argv[++i])
    else if (a === '--json') out.json = argv[++i]
    else if (a === '--md') out.md = argv[++i]
    else if (a === '--glyphs') out.glyphs = argv[++i]
    else if (a === '--preload') out.preload = takeList()
    else if (a === '--css-grep') out.cssGrep = argv[++i]
    else if (a === '--no-font-check') out.fontCheck = false
    else if (a === '--chrome') out.chrome = argv[++i]
    else throw new Error(`unknown argument ${a}`)
  }
  if (!out.base) throw new Error('--base is required')
  return out
}

const GEORGIAN_RE = /[Ⴀ-ჿᲐ-Ჿⴀ-⴯]+/g
const GEORGIAN_FONT_RE = /Noto.?Sans.?Georgian/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const median = (xs) => {
  const s = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b)
  if (!s.length) return null
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

// ---------- Chrome + CDP ----------
async function launchChrome(bin = 'google-chrome') {
  const profile = mkdtempSync(join(tmpdir(), 'cwv-chrome-'))
  const proc = spawn(bin, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-component-update', '--no-sandbox',
  ], { stdio: ['ignore', 'ignore', 'pipe'] })
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = ''
    const t = setTimeout(() => reject(new Error('chrome did not start')), 20000)
    proc.stderr.on('data', (d) => {
      buf += d
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/)
      if (m) { clearTimeout(t); resolve(m[1]) }
    })
    proc.on('exit', (c) => reject(new Error(`chrome exited ${c}: ${buf}`)))
  })
  const cdp = await connect(wsUrl)
  return {
    cdp,
    async close() {
      const exited = new Promise((r) => proc.once('exit', r))
      try { await cdp.send('Browser.close') } catch {}
      await Promise.race([exited, sleep(5000)])
      proc.kill()
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    },
  }
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  const listeners = new Set()
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(`${msg.error.message}`)); else resolve(msg.result)
    } else if (msg.method) {
      for (const l of listeners) l(msg)
    }
  }
  return {
    send(method, params = {}, sessionId) {
      const mid = ++id
      ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }))
      return new Promise((resolve, reject) => pending.set(mid, { resolve, reject }))
    },
    waitFor(method, sessionId, timeout = 30000) {
      return new Promise((resolve, reject) => {
        const t = setTimeout(() => { listeners.delete(l); reject(new Error(`timeout waiting for ${method}`)) }, timeout)
        const l = (msg) => {
          if (msg.method === method && msg.sessionId === sessionId) {
            clearTimeout(t); listeners.delete(l); resolve(msg.params)
          }
        }
        listeners.add(l)
      })
    },
  }
}

/** A fresh incognito-like browser context with one page; returns a session-bound `send`. */
async function newPage(cdp) {
  const { browserContextId } = await cdp.send('Target.createBrowserContext', { disposeOnDetach: true })
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId })
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
  const send = (m, p) => cdp.send(m, p, sessionId)
  return {
    send,
    sessionId,
    async navigate(url) {
      const loaded = cdp.waitFor('Page.loadEventFired', sessionId, 60000)
      const nav = await send('Page.navigate', { url })
      if (nav.errorText) throw new Error(`navigation failed: ${nav.errorText}`)
      await loaded
    },
    async evaluate(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
      return r.result.value
    },
    async close() {
      await cdp.send('Target.closeTarget', { targetId }).catch(() => {})
      await cdp.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {})
    },
  }
}

// ---------- CWV ----------
const OBSERVER_SCRIPT = `(() => {
  const s = window.__cwv = { lcp: [], shifts: [], last: performance.now() };
  const desc = (n) => !n ? null : n.nodeType === 1
    ? n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\\s+/).join('.') : '')
    : '#text';
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { s.lcp.push({ startTime: e.startTime, size: e.size, element: desc(e.element) }); s.last = performance.now(); } })
    .observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { s.shifts.push({ startTime: e.startTime, value: e.value, hadRecentInput: e.hadRecentInput, sources: (e.sources || []).map((x) => desc(x.node)) }); s.last = performance.now(); } })
    .observe({ type: 'layout-shift', buffered: true });
})();`

const COLLECT_SCRIPT = `(() => {
  const fontUrls = new Set();
  const fontFamilies = {};
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules } catch { continue }
    for (const r of rules) {
      if (r.constructor.name !== 'CSSFontFaceRule') continue;
      const fam = r.style.getPropertyValue('font-family').replace(/["']/g, '');
      for (const m of r.cssText.matchAll(/url\\(["']?([^"')]+)/g)) {
        const u = new URL(m[1], sheet.href || location.href).href;
        fontUrls.add(u); fontFamilies[u] = fam;
      }
    }
  }
  const res = performance.getEntriesByType('resource');
  const nav = performance.getEntriesByType('navigation')[0];
  const fonts = res.filter((e) => /\\.woff2?($|\\?)/.test(e.name) || fontUrls.has(e.name))
    .map((e) => ({ name: e.name, family: fontFamilies[e.name] || null, responseEnd: e.responseEnd, transferSize: e.transferSize }));
  const bytes = res.reduce((a, e) => a + (e.transferSize || 0), 0) + (nav ? nav.transferSize : 0);
  return { contentType: document.contentType, lang: document.documentElement.lang, cwv: window.__cwv, fonts, bytes, now: performance.now() };
})()`

async function measureRun(cdp, url, fontCheck) {
  const page = await newPage(cdp)
  try {
    await page.send('Page.enable')
    await page.send('Network.enable')
    await page.send('Network.setCacheDisabled', { cacheDisabled: true })
    await page.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8,
    })
    await page.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.send('Emulation.setDeviceMetricsOverride', { width: 412, height: 823, deviceScaleFactor: 2.625, mobile: true })
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVER_SCRIPT })
    const started = Date.now()
    await page.navigate(url)
    // Quiet window: load + 5 s without a new LCP/shift entry, capped at 20 s from navigation.
    for (;;) {
      await sleep(250)
      const { now, last } = await page.evaluate('({ now: performance.now(), last: window.__cwv ? window.__cwv.last : 0 })')
      if (now - last >= 5000 || Date.now() - started >= 20000) break
    }
    const data = await page.evaluate(COLLECT_SCRIPT)
    const lcpEntry = data.cwv.lcp.at(-1)
    const shifts = data.cwv.shifts.filter((s) => !s.hadRecentInput)
    const cls = shifts.reduce((a, s) => a + s.value, 0)
    const georgianFont = data.fonts.filter((f) => GEORGIAN_FONT_RE.test(f.family ?? ''))
    const geoEnd = georgianFont.length ? Math.max(...georgianFont.map((f) => f.responseEnd)) : null
    const fontSwapShifts = geoEnd == null ? [] : shifts.filter((s) => s.startTime >= geoEnd && s.startTime <= geoEnd + 500)
    const errors = []
    if (data.contentType !== 'text/html') errors.push(`not an HTML document (${data.contentType})`)
    if (!lcpEntry) errors.push('no LCP entry')
    if (fontCheck && data.lang === 'ka' && !georgianFont.length) errors.push('no Georgian webfont resource on a ka page')
    return {
      url, lang: data.lang,
      lcp: lcpEntry ? Math.round(lcpEntry.startTime) : null, lcpElement: lcpEntry?.element ?? null,
      cls: Number(cls.toFixed(4)), shifts, fonts: data.fonts, georgianFontResponseEnd: geoEnd,
      fontSwapShifts, bytes: data.bytes,
      ...(errors.length ? { error: errors.join('; ') } : {}),
    }
  } finally {
    await page.close()
  }
}

async function runCwv(cdp, opts) {
  const version = await cdp.send('Browser.getVersion')
  const results = {}
  for (const path of opts.urls) {
    const url = /^(https?|data):/.test(path) ? path : opts.base + path
    const runs = []
    for (let i = 0; i < opts.runs; i++) {
      try { runs.push(await measureRun(cdp, url, opts.fontCheck)) } catch (e) { runs.push({ url, error: String(e.message ?? e) }) }
    }
    results[path] = {
      runs,
      median: {
        lcp: median(runs.map((r) => r.lcp)), cls: median(runs.map((r) => r.cls)), bytes: median(runs.map((r) => r.bytes)),
      },
      fontSwapShifts: runs.reduce((a, r) => a + (r.fontSwapShifts?.length ?? 0), 0),
      errors: runs.filter((r) => r.error).length,
    }
  }
  const out = {
    chrome: version.product, base: opts.base, date: new Date().toISOString(),
    emulation: '412x823 mobile, CPU 4x, 1.6 Mbps / 150 ms RTT, cache disabled, fresh context per run',
    results,
  }
  if (opts.json) writeFileSync(opts.json, JSON.stringify(out, null, 2))
  if (opts.md) {
    const lines = [`# CWV — ${opts.base}`, '', `${out.chrome} · ${out.emulation} · ${out.date}`, '']
    for (const [path, r] of Object.entries(results)) {
      lines.push(`## ${path}`, '', '| run | LCP ms | CLS | font-swap shifts | bytes | error |', '|---|---|---|---|---|---|')
      r.runs.forEach((x, i) => lines.push(`| ${i + 1} | ${x.lcp ?? '–'} | ${x.cls ?? '–'} | ${x.fontSwapShifts?.length ?? '–'} | ${x.bytes ?? '–'} | ${x.error ?? ''} |`))
      lines.push(`| **median** | **${r.median.lcp}** | **${r.median.cls}** | ${r.fontSwapShifts} total | ${r.median.bytes} | ${r.errors} errors |`, '')
    }
    writeFileSync(opts.md, lines.join('\n'))
  }
  return Object.values(results).every((r) => r.errors === 0)
}

// ---------- glyphs ----------
async function runGlyphs(cdp, opts) {
  const samples = JSON.parse(readFileSync(opts.glyphs, 'utf8'))
  let ok = true
  for (const s of samples) {
    const page = await newPage(cdp)
    let result
    try {
      await page.send('Page.enable')
      await page.navigate(/^(https?|data):/.test(s.url) ? s.url : opts.base + s.url)
      await sleep(1500) // let React hydrate first, or it may discard the probe node
      const prep = await page.evaluate(`(async () => {
        const el = document.querySelector(${JSON.stringify(s.selector)});
        if (!el) return { error: 'selector not found' };
        ${s.openDetails ? `const d = el.closest('details') || el.querySelector('details'); if (d) d.open = true;` : ''}
        await document.fonts.ready;
        const runs = (el.textContent.match(${GEORGIAN_RE}) || []).join(''); // no separators: only Georgian glyphs are probed
        if (!runs) return { error: 'no Georgian text in sample' };
        const cs = getComputedStyle(el);
        const span = document.createElement('span');
        span.id = '__glyph_probe__';
        span.textContent = runs;
        for (const p of ['font-family', 'font-weight', 'font-style', 'font-size']) span.style.setProperty(p, cs.getPropertyValue(p));
        el.after(span);
        void span.offsetWidth;
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { runs: runs.slice(0, 60), fontFamily: cs.fontFamily };
      })()`)
      if (prep.error) {
        result = { ...s, pass: false, error: prep.error }
      } else {
        await page.send('DOM.enable')
        await page.send('CSS.enable')
        await page.send('DOM.getDocument', { depth: 0 })
        const { result: probe } = await page.send('Runtime.evaluate', { expression: "document.getElementById('__glyph_probe__')" })
        if (!probe.objectId) throw new Error('probe node disappeared')
        const { nodeId } = await page.send('DOM.requestNode', { objectId: probe.objectId })
        const { fonts } = await page.send('CSS.getPlatformFontsForNode', { nodeId })
        const glyphs = fonts.reduce((a, f) => a + f.glyphCount, 0)
        const pass = glyphs > 0 && fonts.every((f) => GEORGIAN_FONT_RE.test(f.familyName))
        result = { ...s, pass, sample: prep.runs, cssFontFamily: prep.fontFamily, platformFonts: fonts }
      }
    } catch (e) {
      result = { ...s, pass: false, error: String(e.message ?? e) }
    } finally {
      await page.close()
    }
    ok &&= result.pass
    console.log(`${result.pass ? 'PASS' : 'FAIL'} glyphs ${s.url} ${s.selector} ${
      result.error ?? result.platformFonts.map((f) => `${f.familyName}×${f.glyphCount}`).join(', ')}`)
  }
  return ok
}

// ---------- preload ----------
async function runPreload(opts) {
  const report = {}
  for (const path of opts.preload) {
    const html = await (await fetch(opts.base + path)).text()
    const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0])
    const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
    const fontPreloads = links.filter((l) => attr(l, 'rel') === 'preload' && attr(l, 'as') === 'font').map((l) => attr(l, 'href'))
    const entry = { fontPreloads }
    if (opts.cssGrep) {
      const sheets = links.filter((l) => attr(l, 'rel') === 'stylesheet').map((l) => attr(l, 'href'))
      let found = false
      for (const href of sheets) {
        const css = await (await fetch(new URL(href, opts.base + path))).text()
        if (css.includes(opts.cssGrep)) { found = true; break }
      }
      entry.cssContains = found
    }
    report[path] = entry
  }
  console.log(JSON.stringify(report, null, 2))
  return true
}

// ---------- main ----------
const opts = parseArgs(process.argv.slice(2))
let ok = true
if (opts.preload.length) ok = (await runPreload(opts)) && ok
if (opts.urls.length || opts.glyphs) {
  const chrome = await launchChrome(opts.chrome)
  try {
    if (opts.urls.length) ok = (await runCwv(chrome.cdp, opts)) && ok
    if (opts.glyphs) ok = (await runGlyphs(chrome.cdp, opts)) && ok
  } finally {
    await chrome.close()
  }
}
process.exit(ok ? 0 : 1)
