import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/origin'

/**
 * Crawler policy for the public marketing site.
 *
 * - `*`: everyone may crawl the pages; only `/api/` (form endpoints, never
 *   content) is off limits. `/_next/` is intentionally NOT blocked: search
 *   engines need the JS and CSS to render the page.
 * - ALLOWED_BOTS: search engines, AI answer/search engines and AI training
 *   crawlers, named explicitly so the policy is unambiguous (being found,
 *   cited and recommended by AI assistants is the point for a B2B product).
 *   A bot with its own group ignores the `*` group, so the allow group repeats
 *   the `/api/` disallow.
 * - BLOCKED_BOTS: SEO-tool scrapers and bulk crawlers that cost bandwidth and
 *   bring no visitors.
 *
 * To opt a bot out (e.g. a training crawler), move it from ALLOWED_BOTS to
 * BLOCKED_BOTS. CCBot (Common Crawl) and Amazonbot moved from blocked to
 * allowed for maximum AI exposure; the CTO may veto that by moving them back.
 * robots.txt is voluntary: it stops well-behaved bots only, it is not security.
 */
const ALLOWED_BOTS = [
  // Search engines
  'Googlebot',
  'Bingbot',
  'Applebot',
  'DuckDuckBot',
  'YandexBot',
  // AI search / answer engines (fetch pages to answer or cite)
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'Claude-SearchBot',
  'Claude-User',
  'DuckAssistBot',
  'MistralAI-User',
  // AI training / corpus crawlers
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Amazonbot',
  'meta-externalagent',
  'cohere-ai',
]

const BLOCKED_BOTS = [
  'AhrefsBot',
  'SemrushBot',
  'MJ12bot',
  'DotBot',
  'BLEXBot',
  'DataForSeoBot',
  'serpstatbot',
  'MegaIndex',
  'Barkrowler',
  'PetalBot',
  'Bytespider',
  'ImagesiftBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      { userAgent: ALLOWED_BOTS, allow: '/', disallow: ['/api/'] },
      { userAgent: BLOCKED_BOTS, disallow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
