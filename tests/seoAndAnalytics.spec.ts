import { describe, expect, it } from 'vitest'
import { ARTICLES, CAREER_POSITIONS, SERVICES } from '~/content'
import { isForbiddenAnalyticsKey, sanitizeAnalyticsPayload } from '~/utils/analytics'
import {
  buildRobotsTxt,
  escapeXml,
  getCounterpartLocalePaths,
  isTruthyEnvFlag,
  normalizeCanonicalPath,
  normalizeSiteUrl,
} from '~/utils/seo'
import {
  buildArticleSchema,
  buildJobPostingSchema,
  buildOrganizationSchema,
  buildServiceSchema,
  serializeJsonLd,
} from '~/utils/structuredData'

describe('Phase 9 SEO Helpers & Robots Policy', () => {
  it('parses env boolean strings safely without treating "false" as true', () => {
    expect(isTruthyEnvFlag(true)).toBe(true)
    expect(isTruthyEnvFlag('true')).toBe(true)
    expect(isTruthyEnvFlag(' true ')).toBe(true)
    expect(isTruthyEnvFlag(false)).toBe(false)
    expect(isTruthyEnvFlag('false')).toBe(false)
    expect(isTruthyEnvFlag('')).toBe(false)
    expect(isTruthyEnvFlag(undefined)).toBe(false)
  })

  it('normalizes site URLs and bilateral canonical/hreflang paths', () => {
    expect(normalizeSiteUrl('https://forge.example.com/')).toBe('https://forge.example.com')
    expect(normalizeSiteUrl('')).toBe('https://forge-engineering.example.com')
    expect(normalizeCanonicalPath('/en/projects/')).toBe('/en/projects')
    expect(normalizeCanonicalPath('/')).toBe('/hu')

    expect(getCounterpartLocalePaths('/hu/services/general-contracting/')).toEqual({
      canonicalPath: '/hu/services/general-contracting',
      huPath: '/hu/services/general-contracting',
      enPath: '/en/services/general-contracting',
    })
  })

  it('blocks indexing in demo mode or preview env and disallows admin/privacy/auth routes when live', () => {
    const demoRobots = buildRobotsTxt({
      allowIndexing: true,
      realCompanyMode: false,
      siteUrl: 'https://forge.example.com',
    })
    expect(demoRobots).toBe('User-agent: *\nDisallow: /\n')

    const previewRobots = buildRobotsTxt({
      allowIndexing: true,
      realCompanyMode: true,
      vercelEnv: 'preview',
      siteUrl: 'https://preview-forge.vercel.app',
    })
    expect(previewRobots).toBe('User-agent: *\nDisallow: /\n')

    const prodRobots = buildRobotsTxt({
      allowIndexing: true,
      realCompanyMode: true,
      vercelEnv: 'production',
      careersEnabled: false,
      siteUrl: 'https://forge-company.example.com/',
    })
    expect(prodRobots).toContain('Disallow: /hu/admin')
    expect(prodRobots).toContain('Disallow: /en/admin')
    expect(prodRobots).toContain('Disallow: /hu/privacy')
    expect(prodRobots).toContain('Disallow: /forge-staff-auth')
    expect(prodRobots).toContain('Disallow: /api/')
    expect(prodRobots).toContain('Disallow: /hu/careers')
    expect(prodRobots).toContain('Sitemap: https://forge-company.example.com/sitemap.xml')
  })

  it('escapes XML special characters cleanly', () => {
    expect(escapeXml('https://example.com/?a=1&b="2"<x>')).toBe('https://example.com/?a=1&amp;b=&quot;2&quot;&lt;x&gt;')
  })
})

describe('Phase 9 Schema.org Structured Data Builders', () => {
  it('builds valid JSON-LD for organization, service, article, and job posting', () => {
    const org = buildOrganizationSchema({
      siteUrl: 'https://forge-real.example.com',
      locale: 'en',
      name: 'FORGE Engineering',
      description: 'Integrated industrial engineering and construction.',
      email: 'contact@forge-real.example.com',
    })
    expect(org['@type']).toBe('Organization')
    expect(org.url).toBe('https://forge-real.example.com/en')

    const srv = buildServiceSchema(SERVICES[0]!, 'hu', 'https://forge-real.example.com')
    expect(srv['@type']).toBe('Service')
    expect(srv.inLanguage).toBe('hu-HU')

    const art = buildArticleSchema(ARTICLES[0]!, 'en', 'https://forge-real.example.com')
    expect(art['@type']).toBe('Article')
    expect(art.datePublished).toBe(ARTICLES[0]!.publishedAt)

    const job = buildJobPostingSchema(CAREER_POSITIONS[0]!, 'en', 'https://forge-real.example.com')
    expect(job['@type']).toBe('JobPosting')
    expect(job.title.length).toBeGreaterThan(2)

    expect(serializeJsonLd({ text: '</script><script>alert(1)</script>' })).not.toContain('</script>')
  })
})

describe('Phase 9 Privacy-Aware Analytics Sanitization', () => {
  it('strips all PII fields and email-like strings while preserving safe metrics', () => {
    const sanitized = sanitizeAnalyticsPayload('quote_submitted', {
      locale: 'hu',
      mode: 'live',
      projectType: 'industrial_facility',
      serviceCount: 3,
      budgetBand: 'tier_2',
      hasDocuments: true,
      email: 'lead@company.hu',
      companyName: 'Private Corp Kft.',
      phone: '+36301234567',
      fileName: 'secret-floorplan.pdf',
      notes: 'Confidential margin details',
    })

    expect(sanitized).toEqual({
      locale: 'hu',
      mode: 'live',
      projectType: 'industrial_facility',
      serviceCount: 3,
      budgetBand: 'tier_2',
      hasDocuments: true,
    })

    // Még ha az engedélyezett kulcsban e-mail vagy túl hosszú karakterlánc van, akkor is elveti
    const suspicious = sanitizeAnalyticsPayload('quote_started', {
      locale: 'user@example.com',
      preselectedService: 'x'.repeat(100),
    })
    expect(suspicious).toEqual({})
  })

  it('keeps yes/no attachment flags such as hasCv, but never the attachment itself', () => {
    expect(sanitizeAnalyticsPayload('career_application_submitted', { locale: 'en', mode: 'live', positionCode: 'ENG-01', hasCv: true }))
      .toEqual({ locale: 'en', mode: 'live', positionCode: 'ENG-01', hasCv: true })
    expect(sanitizeAnalyticsPayload('career_application_submitted', { locale: 'en', hasCv: 'cv-anna-kovacs.pdf' })).toEqual({ locale: 'en' })
  })

  it('refuses keys naming personal data by whole word only', () => {
    for (const key of ['email', 'contactEmail', 'cv', 'cvFile', 'ip', 'clientIp', 'fullName', 'site_address', 'hasCv'])
      expect(isForbiddenAnalyticsKey(key, 'value'), key).toBe(true)
    for (const key of ['positionCode', 'description', 'projectType', 'serviceCount', 'locale', 'industry'])
      expect(isForbiddenAnalyticsKey(key, 'value'), key).toBe(false)
    expect(isForbiddenAnalyticsKey('hasCv', true)).toBe(false)
  })
})
