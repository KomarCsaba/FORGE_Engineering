import { publishedCollection } from '../utils/forgeContent'

/**
 * Dinamikusan generált XML sitemap, amely automatikusan tartalmazza
 * a kétnyelvű statikus útvonalakat, projekteket, szolgáltatásokat és cikkeket.
 * (A karrieroldalt szándékosan kihagyjuk, hogy a mintaállások ne indexelődjenek.)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const baseUrl = String(config.public.siteUrl || 'https://forge-engineering.example.com').replace(/\/$/, '')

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
  ]

  const [SERVICES, PROJECTS, ARTICLES] = await Promise.all([
    publishedCollection(event, 'services'), publishedCollection(event, 'projects'), publishedCollection(event, 'articles'),
  ])
  const locales = ['hu', 'en']
  const urls: string[] = []

  for (const locale of locales) {
    for (const path of staticPaths) {
      urls.push(`${baseUrl}/${locale}${path}`)
    }
    for (const service of SERVICES) {
      urls.push(`${baseUrl}/${locale}/services/${service.slug}`)
    }
    for (const project of PROJECTS) {
      urls.push(`${baseUrl}/${locale}/projects/${project.slug}`)
    }
    for (const article of ARTICLES) {
      urls.push(`${baseUrl}/${locale}/insights/${article.slug}`)
    }
  }

  const xmlItems = urls
    .map(
      (loc) => `  <url>
    <loc>${loc}</loc>
    <changefreq>monthly</changefreq>
  </url>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>`

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  // With the CMS on, the sitemap follows published content (rebuilt at most every few minutes by the CDN).
  setHeader(event, 'cache-control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600')
  return xml
})
