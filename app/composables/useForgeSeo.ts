/**
 * Oldalspecifikus SEO, Open Graph, canonical, hreflang és noindex metaadatok kezelése.
 * Alapértelmezettként minden oldal noindex beállítással fut, hacsak a környezeti változó nem engedélyezi.
 */

interface ForgeSeoInput {
  title: string
  description: string
  image?: string
  forceNoIndex?: boolean
}

export function useForgeSeo(input: MaybeRefOrGetter<ForgeSeoInput>) {
  const config = useRuntimeConfig()
  const route = useRoute()
  const { locale } = useI18n()

  const baseUrl = String(config.public.siteUrl || 'https://forge-engineering.example.com').replace(/\/$/, '')
  const allowIndexing = Boolean(config.public.allowIndexing)

  const resolved = computed(() => (typeof input === 'function' ? input() : unref(input)))

  const cleanPath = computed(() => route.path || '/hu')
  const counterpartPath = computed(() => {
    const path = cleanPath.value
    if (path.startsWith('/hu')) {
      return `/en${path.slice(3)}`
    }
    if (path.startsWith('/en')) {
      return `/hu${path.slice(3)}`
    }
    return `/en${path}`
  })

  const huPath = computed(() => (cleanPath.value.startsWith('/hu') ? cleanPath.value : counterpartPath.value))
  const enPath = computed(() => (cleanPath.value.startsWith('/en') ? cleanPath.value : counterpartPath.value))

  const robotsContent = computed(() => {
    if (resolved.value.forceNoIndex || !allowIndexing) {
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
    return img.startsWith('http') ? img : `${baseUrl}${img}`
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
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${baseUrl}${cleanPath.value}` },
      { property: 'og:image', content: ogImageUrl.value },
      { property: 'og:locale', content: locale.value === 'hu' ? 'hu_HU' : 'en_US' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    link: [
      { rel: 'canonical', href: `${baseUrl}${cleanPath.value}` },
      { rel: 'alternate', hreflang: 'hu', href: `${baseUrl}${huPath.value}` },
      { rel: 'alternate', hreflang: 'en', href: `${baseUrl}${enPath.value}` },
      { rel: 'alternate', hreflang: 'x-default', href: `${baseUrl}${huPath.value}` },
    ],
  }))
}
