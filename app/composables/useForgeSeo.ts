/**
 * Oldalspecifikus SEO, Open Graph, canonical, hreflang, strukturált adat (JSON-LD) és noindex kezelés.
 * Alapértelmezettként minden oldal noindex beállítással fut, hacsak a környezeti változó és a valódi
 * vállalati üzemmód nem engedélyezi az indexelést.
 */

import { getCounterpartLocalePaths, isTruthyEnvFlag, normalizeSiteUrl } from '~/utils/seo'
import { serializeJsonLd } from '~/utils/structuredData'

interface ForgeSeoInput {
  title: string
  description: string
  image?: string
  forceNoIndex?: boolean
  ogType?: 'website' | 'article'
  structuredData?: unknown | unknown[] | null
}

export function useForgeSeo(input: MaybeRefOrGetter<ForgeSeoInput>) {
  const config = useRuntimeConfig()
  const route = useRoute()
  const { locale } = useI18n()

  const baseUrl = computed(() => normalizeSiteUrl(config.public.siteUrl))
  const allowIndexing = computed(() => isTruthyEnvFlag(config.public.allowIndexing))
  const realCompanyMode = computed(() => isTruthyEnvFlag(config.public.realCompanyMode))

  const resolved = computed(() => (typeof input === 'function' ? input() : unref(input)))

  const localePaths = computed(() => getCounterpartLocalePaths(route.path || '/hu'))

  const robotsContent = computed(() => {
    if (resolved.value.forceNoIndex || !allowIndexing.value || !realCompanyMode.value) {
      return 'noindex, nofollow'
    }
    return 'index, follow'
  })

  const fullTitle = computed(() =>
    resolved.value.title.includes('FORGE Engineering')
      ? resolved.value.title
      : `${resolved.value.title} | FORGE Engineering`,
  )

  const ogImageUrl = computed(() => {
    const img = resolved.value.image || '/images/hero/forge-hero-steel.jpg'
    return img.startsWith('http') ? img : `${baseUrl.value}${img.startsWith('/') ? '' : '/'}${img}`
  })

  const jsonLdScripts = computed(() => {
    if (!realCompanyMode.value || resolved.value.forceNoIndex || !resolved.value.structuredData) {
      return []
    }
    const items = Array.isArray(resolved.value.structuredData)
      ? resolved.value.structuredData.filter(Boolean)
      : [resolved.value.structuredData]

    return items.map((item, idx) => ({
      key: `forge-jsonld-${idx}`,
      type: 'application/ld+json' as const,
      innerHTML: serializeJsonLd(item),
    }))
  })

  useHead(() => ({
    htmlAttrs: {
      lang: locale.value === 'hu' ? 'hu' : 'en',
    },
    title: fullTitle.value,
    meta: [
      { name: 'description', content: resolved.value.description },
      { name: 'robots', content: robotsContent.value },
      { property: 'og:title', content: fullTitle.value },
      { property: 'og:description', content: resolved.value.description },
      { property: 'og:type', content: resolved.value.ogType || 'website' },
      { property: 'og:url', content: `${baseUrl.value}${localePaths.value.canonicalPath}` },
      { property: 'og:image', content: ogImageUrl.value },
      { property: 'og:locale', content: locale.value === 'hu' ? 'hu_HU' : 'en_US' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    link: [
      { rel: 'canonical', href: `${baseUrl.value}${localePaths.value.canonicalPath}` },
      { rel: 'alternate', hreflang: 'hu', href: `${baseUrl.value}${localePaths.value.huPath}` },
      { rel: 'alternate', hreflang: 'en', href: `${baseUrl.value}${localePaths.value.enPath}` },
      { rel: 'alternate', hreflang: 'x-default', href: `${baseUrl.value}${localePaths.value.huPath}` },
    ],
    script: jsonLdScripts.value,
  }))
}
