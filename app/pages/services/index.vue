<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { projectsByService } from '~/utils/contentQueries'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Szolgáltatások áttekintő oldala – mind a nyolc mérnöki és kivitelezési terület.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { services: SERVICES, projects } = await useForgeContent('services', 'projects')
const getProjectsByServiceId = (id: string) => projectsByService(projects.value, id)

useForgeSeo(() => ({
  title: t('services.title'),
  description: t('services.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <UiForgeSectionHeader
          :eyebrow="t('services.eyebrow')"
          :title="t('services.title')"
          :subtitle="t('services.subtitle')"
          as="h1"
          theme="dark"
        />
        <UiForgeDemoBanner :text="t('brand.disclaimer')" />
      </div>
    </section>

    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <article
          v-for="service in SERVICES"
          :key="service.id"
          class="border border-[#181A1D]/20 bg-[#F5F5F2] flex flex-col justify-between hover:border-[#181A1D] transition-colors"
        >
          <div>
            <div class="aspect-[16/9] bg-[#17191C] relative overflow-hidden">
              <img
                :src="service.image.src"
                :alt="getLocalizedText(service.image.alt, currentLocale)"
                class="w-full h-full object-cover"
                loading="lazy"
              >
              <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-xs font-semibold text-[#FF641E]">
                {{ service.code }}
              </span>
            </div>

            <div class="p-6 space-y-4">
              <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D]">
                <NuxtLink :to="localePath(`/services/${service.slug}`)" class="hover:text-[#9E3304] transition-colors">
                  {{ getLocalizedText(service.title, currentLocale) }}
                </NuxtLink>
              </h2>
              <p class="text-sm text-[#43474D] leading-relaxed">
                {{ getLocalizedText(service.summary, currentLocale) }}
              </p>

              <ul class="space-y-1.5 pt-2 border-t border-[#181A1D]/15 text-xs text-[#181A1D]">
                <li
                  v-for="resp in getLocalizedList(service.responsibilities, currentLocale).slice(0, 3)"
                  :key="resp"
                  class="flex items-start gap-2"
                >
                  <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
                  <span>{{ resp }}</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-[#181A1D]/15 bg-[#E6E6E1] flex flex-wrap items-center justify-between gap-3">
            <span class="font-mono-tech text-xs text-[#52575E]">
              {{ getProjectsByServiceId(service.id).length }} {{ t('projects.eyebrow').toLowerCase() }}
            </span>
            <NuxtLink
              :to="localePath(`/services/${service.slug}`)"
              class="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold uppercase text-[#181A1D] hover:text-[#9E3304]"
            >
              <span>{{ t('common.learnMore') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <section class="bg-[#17191C] border-t border-[#383D43] py-14">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 class="font-display text-3xl font-bold uppercase text-[#F5F5F2]">
            {{ t('services.ctaTitle') }}
          </h2>
          <p class="text-sm text-[#A2A8B0] mt-1">{{ t('home.closingCta.subtitle') }}</p>
        </div>
        <NuxtLink :to="localePath('/request-quote')" class="forge-btn-primary">
          <span>{{ t('home.closingCta.primary') }}</span>
          <ArrowRight class="w-4 h-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
