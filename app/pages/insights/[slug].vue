<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, Clock } from '@lucide/vue'
import { bySlug, pickByIds, relatedArticles as findRelatedArticles } from '~/utils/contentQueries'
import type { LocaleCode, Service } from '~/types/domain'
import { formatDateLocalized, getLocalizedList, getLocalizedText } from '~/utils/formatting'
import { buildArticleSchema } from '~/utils/structuredData'

/**
 * Mérnöki magazin cikkoldala (/insights/[slug]).
 */
const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const runtimeConfig = useRuntimeConfig()
const { trackEvent } = useForgeAnalytics()

const { articles, services } = await useForgeContent('articles', 'services')
const article = computed(() => bySlug(articles.value, String(route.params.slug || '')))

if (!article.value && route.query.preview !== '1') {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

useForgeSeo(() => ({
  title: article.value ? getLocalizedText(article.value.title, currentLocale.value) : t('insightsPage.eyebrow'),
  description: article.value ? getLocalizedText(article.value.excerpt, currentLocale.value) : '',
  image: article.value?.coverImage.src,
  ogType: 'article',
  forceNoIndex: route.query.preview === '1',
  structuredData: article.value
    ? buildArticleSchema(article.value, currentLocale.value, String(runtimeConfig.public.siteUrl || ''), t('brand.name'))
    : null,
}))

onMounted(() => {
  if (article.value && route.query.preview !== '1') {
    trackEvent('article_viewed', {
      locale: currentLocale.value,
      articleCode: article.value.code,
      slug: article.value.slug,
    })
  }
})

const relatedArticles = computed(() => article.value ? findRelatedArticles(articles.value, article.value) : [])
const relatedServices = computed<Service[]>(() => article.value ? pickByIds(services.value, article.value.relatedServiceIds) : [])
</script>

<template>
  <div v-if="article">
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <NuxtLink
          :to="localePath('/insights')"
          class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[#A2A8B0] hover:text-[#FF641E]"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('insightsPage.eyebrow') }}</span>
        </NuxtLink>

        <div class="flex flex-wrap items-center gap-4 font-mono-tech text-xs text-[#A2A8B0]">
          <span class="px-2.5 py-1 border border-[#FF641E] text-[#FF641E]">{{ article.code }}</span>
          <span>{{ getLocalizedText(article.category, currentLocale) }}</span>
          <span>{{ formatDateLocalized(article.publishedAt, currentLocale, 'full') }}</span>
          <span class="inline-flex items-center gap-1">
            <Clock class="w-3.5 h-3.5 text-[#FF641E]" aria-hidden="true" />
            {{ article.readingTimeMinutes }} {{ t('insightsPage.readingTime') }}
          </span>
        </div>

        <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase text-[#F5F5F2] leading-[0.96]">
          {{ getLocalizedText(article.title, currentLocale) }}
        </h1>

        <p class="text-lg text-[#D4D5D0] leading-relaxed">
          {{ getLocalizedText(article.excerpt, currentLocale) }}
        </p>

        <div class="border border-[#383D43] bg-[#22252A] p-2">
          <img
            :src="article.coverImage.src"
            :alt="getLocalizedText(article.coverImage.alt, currentLocale)"
            class="w-full aspect-[16/9] object-cover"
          >
        </div>
      </div>
    </section>

    <article class="bg-[#F1F1ED] text-[#181A1D] border-b border-[#C6C8C2] py-12 lg:py-16">
      <div class="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <UiForgeDemoBanner :text="t('insightsPage.articleDisclaimer')" surface="light" />

        <section v-for="sec in article.sections" :key="sec.heading.en" class="space-y-4">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D]">
            {{ getLocalizedText(sec.heading, currentLocale) }}
          </h2>
          <p
            v-for="para in getLocalizedList(sec.paragraphs, currentLocale)"
            :key="para"
            class="text-base text-[#2B2F35] leading-relaxed"
          >
            {{ para }}
          </p>

          <div
            v-if="sec.keyTakeaway"
            class="p-5 border-l-4 border-[#FF641E] bg-[#F5F5F2] border border-[#181A1D]/15"
          >
            <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#9E3304] block mb-1">
              {{ t('insightsPage.keyTakeaway') }}
            </span>
            <p class="text-sm font-medium text-[#181A1D]">
              {{ getLocalizedText(sec.keyTakeaway, currentLocale) }}
            </p>
          </div>
        </section>
      </div>
    </article>

    <section class="bg-[#17191C] py-12 lg:py-16">
      <div class="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2] mb-4">
            {{ t('insightsPage.relatedArticles') }}
          </h2>
          <div class="space-y-3">
            <NuxtLink
              v-for="rel in relatedArticles"
              :key="rel.id"
              :to="localePath(`/insights/${rel.slug}`)"
              class="block p-4 border border-[#383D43] bg-[#22252A] hover:border-[#FF641E]"
            >
              <span class="font-mono-tech text-xs text-[#FF641E]">{{ rel.code }}</span>
              <p class="font-display text-xl font-bold uppercase text-[#F5F5F2] mt-1">
                {{ getLocalizedText(rel.title, currentLocale) }}
              </p>
            </NuxtLink>
          </div>
        </div>

        <div>
          <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2] mb-4">
            {{ t('insightsPage.relatedServices') }}
          </h2>
          <div class="space-y-3">
            <NuxtLink
              v-for="srv in relatedServices"
              :key="srv.id"
              :to="localePath(`/services/${srv.slug}`)"
              class="p-4 border border-[#383D43] bg-[#22252A] hover:border-[#FF641E] flex items-center justify-between gap-2"
            >
              <div>
                <span class="font-mono-tech text-xs text-[#FF641E]">{{ srv.code }}</span>
                <p class="font-display text-xl font-bold uppercase text-[#F5F5F2] mt-0.5">
                  {{ getLocalizedText(srv.title, currentLocale) }}
                </p>
              </div>
              <ArrowUpRight class="w-4 h-4 text-[#FF641E] shrink-0" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
