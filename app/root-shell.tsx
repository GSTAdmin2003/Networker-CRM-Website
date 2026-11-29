import { Plus_Jakarta_Sans, Inter, JetBrains_Mono, Noto_Sans_Georgian } from 'next/font/google'
import '@/app/globals.css'
import '@/styles/landing.css'
import type { Lang } from '@/lib/i18n'

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-head',
  display: 'swap',
})
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
})
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

/**
 * Georgian glyphs. The brand fonts above have no Georgian, so without this
 * every Georgian character rendered in a system fallback (DejaVu, Sylfaen…).
 * Variable font (all weights), Georgian subset preloaded. It is loaded on the
 * English pages too: they render Georgian in the language switch and the
 * legal name, so the browser downloads it there anyway. (A separate
 * non-preloaded loader in the English layout does not help: Turbopack merges
 * both layouts' font CSS into the shared chunk and preloads it everywhere.)
 */
const notoGeorgian = Noto_Sans_Georgian({
  subsets: ['georgian'],
  variable: '--font-georgian',
  display: 'swap',
})

/**
 * The document shell shared by every route. The site has TWO root layouts (one
 * per language, see `app/(ka)` and `app/(en)`) so the server-rendered
 * `<html lang>` is correct for each URL: crawlers, screen readers and browser
 * translation prompts all read it before any JavaScript runs.
 */
export function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${jakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable} ${notoGeorgian.variable}`}>
      <body>
        {children}
      </body>
    </html>
  )
}
