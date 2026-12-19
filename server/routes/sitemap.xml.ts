import { escapeXml, isTruthyEnvFlag, normalizeSiteUrl } from '../../app/utils/seo'
import { publishedCollection } from '../utils/forgeContent'

/**
 * Dinamikusan generált XML sitemap kétnyelvű hreflang alternatívákkal,
 * XML-védett URL-ekkel és a privát/admin/demó útvonalak kizárásával.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const baseUrl = normalizeSiteUrl(config.public.siteUrl)
  const realCompanyMode = isTruthyEnvFlag(config.public.realCompanyMode)
  const careersEnabled = isTruthyEnvFlag(config.public.careersEnabled)
  const allowIndexing = isTruthyEnvFlag(config.public.allowIndexing)

  const staticPaths = [
    '',
    '/services',
    '/projects',
    '/engineering',
    '/process',
    '/sustainability',
    '/about',
    '/team',
    '/insights',
    '/request-quote',
    '/contact',
    ...(realCompanyMode && careersEnabled && allowIndexing ? ['/careers'] : []),
  ]

  const [SERVICES, PROJECTS, ARTICLES] = await Promise.all([
    publishedCollection(event, 'services'), publishedCollection(event, 'projects'), publishedCollection(event, 'articles'),
  ])

  interface SitemapEntry {
    path: string
    lastmod?: string
  }

  const entries: SitemapEntry[] = [
    ...staticPaths.map((path) => ({ path })),
    ...SERVICES.map((service) => ({ path: `/services/${service.slug}` })),
    ...PROJECTS.map((project) => ({
      path: `/projects/${project.slug}`,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(project.startDate) ? project.startDate : undefined,
    })),
    ...ARTICLES.map((article) => ({
      path: `/insights/${article.slug}`,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(article.publishedAt) ? article.publishedAt : undefined,
    })),
  ]

  const locales = ['hu', 'en'] as const
  const xmlItems: string[] = []

  for (const locale of locales) {
    for (const entry of entries) {
      const loc = escapeXml(`${baseUrl}/${locale}${entry.path}`)
      const huHref = escapeXml(`${baseUrl}/hu${entry.path}`)
      const enHref = escapeXml(`${baseUrl}/en${entry.path}`)
      const lastmodLine = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''

      xmlItems.push(
        `  <url>
    <loc>${loc}</loc>${lastmodLine}
    <xhtml:link rel="alternate" hreflang="hu" href="${huHref}" />
    <xhtml:link rel="alternate" hreflang="en" href="${enHref}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${huHref}" />
    <changefreq>monthly</changefreq>
  </url>`,
      )
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${xmlItems.join('\n')}
</urlset>`

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  // With the CMS on, the sitemap follows published content (rebuilt at most every few minutes by the CDN).
  setHeader(event, 'cache-control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600')
  return xml
})
