<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { ENGINEERING_COMPETENCIES } from '~/content/engineering/competencies'
import { pickByIds } from '~/utils/contentQueries'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Mérnöki kompetenciák oldala: kilenc műszaki szakterület és interaktív SVG axonometrikus épületábra.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { services } = await useForgeContent('services')
const linkedServices = (ids: string[]) => pickByIds(services.value, ids)

useForgeSeo(() => ({
  title: t('engineeringPage.title'),
  description: t('engineeringPage.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('engineeringPage.eyebrow')"
          :title="t('engineeringPage.title')"
          :subtitle="t('engineeringPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('brand.disclaimer')" />
      </div>
    </section>

    <!-- Interaktív axonometrikus épületrendszer-ábra -->
    <section class="bg-[#22252A] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <UiForgeSectionHeader
          :eyebrow="t('engineeringPage.diagramEyebrow')"
          :title="t('engineeringPage.diagramTitle')"
          :subtitle="t('engineeringPage.diagramSubtitle')"
          theme="dark"
        />
        <EngineeringBuildingAxonometricDiagram />
      </div>
    </section>

    <!-- Kilenc mérnöki kompetencia rács -->
    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article
            v-for="comp in ENGINEERING_COMPETENCIES"
            :key="comp.id"
            class="p-6 border border-[#181A1D]/20 bg-[#F5F5F2] flex flex-col justify-between gap-5"
          >
            <div class="space-y-3">
              <span class="font-mono-tech text-xs font-semibold text-[#9E3304]">{{ comp.code }}</span>
              <h2 class="font-display text-2xl sm:text-3xl font-bold uppercase text-[#181A1D]">
                {{ getLocalizedText(comp.title, currentLocale) }}
              </h2>
              <p class="text-sm font-medium text-[#181A1D] leading-relaxed">
                {{ getLocalizedText(comp.summary, currentLocale) }}
              </p>
              <p class="text-xs text-[#43474D] leading-relaxed">
                {{ getLocalizedText(comp.details, currentLocale) }}
              </p>
            </div>

            <div class="pt-4 border-t border-[#181A1D]/15 space-y-3">
              <div>
                <p class="font-mono-tech text-[10px] uppercase tracking-wider text-[#52575E] mb-1.5">
                  {{ t('engineeringPage.deliverablesLabel') }}
                </p>
                <ul class="space-y-1 text-xs text-[#181A1D]">
                  <li v-for="del in getLocalizedList(comp.deliverables, currentLocale)" :key="del" class="flex items-start gap-1.5">
                    <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
                    <span>{{ del }}</span>
                  </li>
                </ul>
              </div>

              <div class="flex flex-wrap gap-1.5">
                <NuxtLink
                  v-for="srv in linkedServices(comp.relatedServiceIds)"
                  :key="srv.id"
                  :to="localePath(`/services/${srv.slug}`)"
                  class="inline-flex items-center gap-1 px-2.5 py-1 border border-[#181A1D]/30 bg-[#E6E6E1] font-mono-tech text-[11px] text-[#181A1D] hover:bg-[#181A1D] hover:text-[#F5F5F2] transition-colors"
                >
                  <span>{{ getLocalizedText(srv.shortTitle, currentLocale) }}</span>
                  <ArrowUpRight class="w-3 h-3" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
