/**
 * Környezeti változótól függő robots.txt kiszolgálás.
 * Alapértelmezés szerint tiltja az indexelést, mivel a FORGE Engineering fiktív koncepció.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const allowIndexing = Boolean(config.public.allowIndexing)
  const baseUrl = String(config.public.siteUrl || 'https://forge-engineering.example.com').replace(/\/$/, '')

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')

  if (!allowIndexing) {
    return `User-agent: *\nDisallow: /\n`
  }

  return `User-agent: *\nAllow: /\nDisallow: /hu/careers\nDisallow: /en/careers\nSitemap: ${baseUrl}/sitemap.xml\n`
})
