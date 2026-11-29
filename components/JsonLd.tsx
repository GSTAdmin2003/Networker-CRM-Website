import { jsonLd } from '@/lib/site'

/** Renders one JSON-LD `@graph` (server component; `<` is escaped by `jsonLd`). */
export function JsonLd({ graph }: { graph: Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd({ '@context': 'https://schema.org', '@graph': graph }) }}
    />
  )
}
