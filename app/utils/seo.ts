/**
 * Tiszta, SSR- és szerveroldalon egyaránt használható SEO, canonical, robots.txt és XML segédfüggvények.
 */

export const DEFAULT_SITE_URL = 'https://forge-engineering.example.com'

/**
 * Biztonságos logikai környezeti változó-kiértékelés (elkerüli a Boolean('false') === true hibát).
 */
export function isTruthyEnvFlag(value: unknown): boolean {
  if (value === true) return true
  if (typeof value === 'string') return value.trim().toLowerCase() === 'true'
  return false
}

/**
 * Egységesíti a publikus alap-URL-t (záró perjel nélkül).
 */
export function normalizeSiteUrl(raw: unknown): string {
  const candidate = typeof raw === 'string' ? raw.trim() : ''
  if (!candidate) return DEFAULT_SITE_URL
  return candidate.replace(/\/+$/, '') || DEFAULT_SITE_URL
}

/**
 * Egységesíti a canonical útvonalat (záró perjel és query paraméterek nélkül).
 */
export function normalizeCanonicalPath(rawPath: string): string {
  const withoutQuery = (rawPath || '/hu').split('?')[0]?.split('#')[0] || '/hu'
  if (withoutQuery === '/' || withoutQuery === '') return '/hu'
  const trimmed = withoutQuery.replace(/\/+$/, '')
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

/**
 * Kiszámítja a kétnyelvű (/hu <-> /en) párútvonalat.
 */
export function getCounterpartLocalePaths(rawPath: string): { canonicalPath: string; huPath: string; enPath: string } {
  const canonicalPath = normalizeCanonicalPath(rawPath)

  if (canonicalPath === '/hu' || canonicalPath.startsWith('/hu/')) {
    const suffix = canonicalPath === '/hu' ? '' : canonicalPath.slice(3)
    return { canonicalPath, huPath: canonicalPath, enPath: `/en${suffix}` }
  }
  if (canonicalPath === '/en' || canonicalPath.startsWith('/en/')) {
    const suffix = canonicalPath === '/en' ? '' : canonicalPath.slice(3)
    return { canonicalPath, huPath: `/hu${suffix}`, enPath: canonicalPath }
  }

  return { canonicalPath, huPath: `/hu${canonicalPath}`, enPath: `/en${canonicalPath}` }
}

export interface RobotsTxtOptions {
  allowIndexing: boolean
  realCompanyMode: boolean
  vercelEnv?: string
  careersEnabled?: boolean
  siteUrl: unknown
}

/**
 * Előállítja a robots.txt tartalmát.
 * Staging (VERCEL_ENV=preview), fiktív demonstrációs mód (!realCompanyMode) vagy letiltott indexelés
 * esetén minden útvonalat tilt; éles engedélyezéskor is kizárja az admin, privacy, auth és API útvonalakat.
 */
export function buildRobotsTxt(options: RobotsTxtOptions): string {
  const baseUrl = normalizeSiteUrl(options.siteUrl)
  const isPreviewEnv = options.vercelEnv === 'preview'

  if (!options.allowIndexing || !options.realCompanyMode || isPreviewEnv) {
    return 'User-agent: *\nDisallow: /\n'
  }

  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /hu/admin',
    'Disallow: /en/admin',
    'Disallow: /hu/privacy',
    'Disallow: /en/privacy',
    'Disallow: /forge-staff-auth',
    'Disallow: /api/',
    'Disallow: /media/',
  ]

  if (!options.careersEnabled) {
    lines.push('Disallow: /hu/careers', 'Disallow: /en/careers')
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`, '')
  return lines.join('\n')
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
