import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Lang } from '@/lib/i18n'
import { HOME_META, SITE_NAME } from '@/lib/site'

export const OG_SIZE = { width: 1200, height: 630 }

const DEMO_CTA: Record<Lang, string> = { ka: 'დაჯავშნეთ დემო', en: 'Book a demo' }

const TAGLINE: Record<Lang, string> = {
  ka: 'ყველაფერი ერთში · AI-ზე დაფუძნებული',
  en: 'All-in-one · AI-powered',
}

/**
 * The social preview card for one language. Rendered at build time (Node
 * runtime) with a bundled Noto Sans Georgian Bold (OFL, assets/fonts), because
 * the image renderer has no Georgian glyphs of its own.
 */
export async function socialImage(lang: Lang) {
  const georgian = await readFile(join(process.cwd(), 'assets/fonts/NotoSansGeorgian-Bold.ttf'))
  const headline = HOME_META[lang].title.replace(`${SITE_NAME} — `, '')
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0F1C32',
          width: '100%', height: '100%',
          display: 'flex', flexDirection: 'column',
          alignItems: 'flex-start', justifyContent: 'center',
          padding: '80px 96px', fontFamily: 'Noto Sans Georgian',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <div style={{ width: 48, height: 48, background: '#0D9488', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ color: 'white', fontSize: 24, fontWeight: 700 }}>N</div>
          </div>
          <span style={{ color: 'white', fontSize: 28, fontWeight: 700 }}>{SITE_NAME}</span>
        </div>
        <div style={{ color: 'white', fontSize: 60, fontWeight: 700, lineHeight: 1.15, maxWidth: 960, marginBottom: 28 }}>
          {headline}
        </div>
        <div style={{ color: '#14B8A6', fontSize: 26, fontWeight: 700 }}>
          {`${TAGLINE[lang]} · ${DEMO_CTA[lang]}`}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: 'Noto Sans Georgian', data: georgian, style: 'normal', weight: 700 }],
    },
  )
}
