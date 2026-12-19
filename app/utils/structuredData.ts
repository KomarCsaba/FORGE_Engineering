/**
 * Schema.org strukturált adat (JSON-LD) építők éles vállalati módhoz.
 * Demonstrációs/fiktív módban (realCompanyMode = false) ezek nem jelennek meg az oldalon.
 */

import type { Article, CareerPosition, LocaleCode, Service } from '~/types/domain'
import { getLocalizedText } from './formatting'
import { normalizeSiteUrl } from './seo'

export interface OrganizationSchemaOptions {
  siteUrl: string
  locale: LocaleCode
  name: string
  description: string
  email?: string
  phone?: string
  logoPath?: string
}

export function buildOrganizationSchema(options: OrganizationSchemaOptions) {
  const baseUrl = normalizeSiteUrl(options.siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: options.name,
    url: `${baseUrl}/${options.locale}`,
    logo: `${baseUrl}${options.logoPath || '/favicon.svg'}`,
    description: options.description,
    ...(options.email || options.phone
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            availableLanguage: ['Hungarian', 'English'],
            ...(options.email ? { email: options.email } : {}),
            ...(options.phone ? { telephone: options.phone } : {}),
          },
        }
      : {}),
  }
}

export function buildServiceSchema(
  service: Service,
  locale: LocaleCode,
  siteUrl: string,
  organizationName = 'FORGE Engineering',
) {
  const baseUrl = normalizeSiteUrl(siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: getLocalizedText(service.title, locale),
    description: getLocalizedText(service.summary, locale),
    serviceType: getLocalizedText(service.shortTitle, locale),
    url: `${baseUrl}/${locale}/services/${service.slug}`,
    provider: {
      '@type': 'Organization',
      name: organizationName,
      url: baseUrl,
    },
    inLanguage: locale === 'hu' ? 'hu-HU' : 'en-US',
  }
}

export function buildArticleSchema(
  article: Article,
  locale: LocaleCode,
  siteUrl: string,
  organizationName = 'FORGE Engineering',
) {
  const baseUrl = normalizeSiteUrl(siteUrl)
  const image = article.coverImage.src.startsWith('http')
    ? article.coverImage.src
    : `${baseUrl}${article.coverImage.src}`

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: getLocalizedText(article.title, locale),
    description: getLocalizedText(article.excerpt, locale),
    datePublished: article.publishedAt,
    image: [image],
    url: `${baseUrl}/${locale}/insights/${article.slug}`,
    articleSection: getLocalizedText(article.category, locale),
    publisher: {
      '@type': 'Organization',
      name: organizationName,
      url: baseUrl,
    },
    inLanguage: locale === 'hu' ? 'hu-HU' : 'en-US',
  }
}

export function buildJobPostingSchema(
  position: CareerPosition,
  locale: LocaleCode,
  siteUrl: string,
  organizationName = 'FORGE Engineering',
) {
  const baseUrl = normalizeSiteUrl(siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: getLocalizedText(position.title, locale),
    description: getLocalizedText(position.summary, locale),
    employmentType: getLocalizedText(position.employmentType, 'en'),
    hiringOrganization: {
      '@type': 'Organization',
      name: organizationName,
      sameAs: baseUrl,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: getLocalizedText(position.location, locale),
      },
    },
    url: `${baseUrl}/${locale}/careers`,
  }
}

/**
 * XSS-védett JSON-LD sorosítás script tag-ek bezárásának kivédésével.
 */
export function serializeJsonLd(payload: unknown): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c')
}
