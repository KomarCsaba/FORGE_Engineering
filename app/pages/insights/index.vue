<script setup lang="ts">
import { ArrowUpRight, Clock } from '@lucide/vue'
import type { LocaleCode } from '~/types/domain'
import { formatDateLocalized, getLocalizedText } from '~/utils/formatting'

/**
 * Mérnöki magazin áttekintő oldal (/insights).
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { articles: ARTICLES } = await useForgeContent('articles')

useForgeSeo(() => ({
  title: t('insightsPage.title'),
  description: t('insightsPage.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('insightsPage.eyebrow')"
          :title="t('insightsPage.title')"
          :subtitle="t('insightsPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('insightsPage.articleDisclaimer')" />
      </div>
    </section>

    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="article in ARTICLES"
          :key="article.id"
          class="border border-[#181A1D]/20 bg-[#F5F5F2] flex flex-col justify-between hover:border-[#181A1D] transition-colors"
        >
          <div>
            <NuxtLink :to="localePath(`/insights/${article.slug}`)" class="block aspect-[16/10] bg-[#17191C] overflow-hidden relative">
              <img
                :src="article.coverImage.src"
                :alt="getLocalizedText(article.coverImage.alt, currentLocale)"
                class="w-full h-full object-cover"
                loading="lazy"
              >
              <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-[11px] font-semibold text-[#FF641E]">
                {{ article.code }}
              </span>
            </NuxtLink>

            <div class="p-6 space-y-3">
              <div class="flex items-center justify-between gap-2 font-mono-tech text-[11px] uppercase text-[#52575E]">
                <span>{{ getLocalizedText(article.category, currentLocale) }}</span>
                <span class="inline-flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 text-[#9E3304]" aria-hidden="true" />
                  {{ article.readingTimeMinutes }} {{ t('insightsPage.readingTime') }}
                </span>
              </div>

              <h2 class="font-display text-2xl sm:text-3xl font-bold uppercase text-[#181A1D] leading-tight">
                <NuxtLink :to="localePath(`/insights/${article.slug}`)" class="hover:text-[#9E3304] transition-colors">
                  {{ getLocalizedText(article.title, currentLocale) }}
                </NuxtLink>
              </h2>

              <p class="text-sm text-[#43474D] leading-relaxed">
                {{ getLocalizedText(article.excerpt, currentLocale) }}
              </p>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-[#181A1D]/15 bg-[#E6E6E1] flex items-center justify-between">
            <span class="font-mono-tech text-xs text-[#52575E]">
              {{ formatDateLocalized(article.publishedAt, currentLocale, 'short') }}
            </span>
            <NuxtLink
              :to="localePath(`/insights/${article.slug}`)"
              class="inline-flex items-center gap-1 font-mono-tech text-xs font-semibold uppercase text-[#181A1D] hover:text-[#9E3304]"
            >
              <span>{{ t('insightsPage.readArticle') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
