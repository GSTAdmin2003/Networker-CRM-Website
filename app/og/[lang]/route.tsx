import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { LANGS } from '@/lib/routes'
import { socialImage } from '@/components/og/socialImage'

/**
 * Social preview images at stable URLs: `/og/ka` and `/og/en` (PNG, built
 * once at build time). A plain route handler instead of the
 * `opengraph-image` file convention, because inside route groups that
 * convention appends a hash to the URL, and `OG_IMAGE` in lib/site.ts needs a
 * URL it can name.
 */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!LANGS.includes(lang as Lang)) notFound()
  return socialImage(lang as Lang)
}
