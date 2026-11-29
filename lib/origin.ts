/**
 * Canonical origin of the public site. The marketing site is served at the
 * bare apex `networkercrm.ge` (www redirects to it; the CRM app lives on
 * `crm.networkercrm.ge`). Every canonical URL, sitemap entry, social preview
 * and structured-data URL is built from this ONE constant.
 *
 * Kept in a module with no imports so that every other module (routes,
 * metadata, schema) can depend on it without creating an import cycle.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://networkercrm.ge').replace(/\/$/, '')
