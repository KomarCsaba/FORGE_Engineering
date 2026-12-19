<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { pickByIds } from '~/utils/contentQueries'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Szakmai csapat (/team) – hat fiktív vezetői és mérnöki profil monogrammal.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { services, team: TEAM_MEMBERS } = await useForgeContent('services', 'team')
const linkedServices = (ids: string[]) => pickByIds(services.value, ids)

useForgeSeo(() => ({
  title: t('teamPage.title'),
  description: t('teamPage.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('teamPage.eyebrow')"
          :title="t('teamPage.title')"
          :subtitle="t('teamPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('teamPage.disclaimer')" />
      </div>
    </section>

    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="member in TEAM_MEMBERS"
          :key="member.id"
          class="border border-[#181A1D]/20 bg-[#F5F5F2] flex flex-col justify-between"
        >
          <div>
            <!-- Ipari monogram-panel és koordinátakeret (portréhelyettesítő koncepció) -->
            <div class="p-6 bg-[#17191C] text-[#F5F5F2] border-b border-[#383D43] flex items-center justify-between gap-4">
              <div class="w-16 h-16 border-2 border-[#FF641E] bg-[#22252A] flex items-center justify-center font-display text-3xl font-bold tracking-wider">
                {{ member.monogram }}
              </div>
              <div class="text-right font-mono-tech">
                <span class="text-xs text-[#FF641E] block">{{ member.code }}</span>
                <span class="text-[11px] text-[#A2A8B0] uppercase mt-1 block">
                  {{ getLocalizedText(member.department, currentLocale) }}
                </span>
              </div>
            </div>

            <div class="p-6 space-y-3">
              <div>
                <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D]">
                  {{ member.name }}
                </h2>
                <p class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#9E3304] mt-0.5">
                  {{ getLocalizedText(member.role, currentLocale) }}
                </p>
              </div>
              <p class="text-sm text-[#43474D] leading-relaxed">
                {{ getLocalizedText(member.bio, currentLocale) }}
              </p>

              <div class="pt-3 border-t border-[#181A1D]/15">
                <p class="font-mono-tech text-[10px] uppercase tracking-wider text-[#52575E] mb-2">
                  {{ t('teamPage.competencies') }}
                </p>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="comp in getLocalizedList(member.competencies, currentLocale)"
                    :key="comp"
                    class="px-2 py-1 border border-[#181A1D]/20 bg-[#F1F1ED] font-mono-tech text-[11px] text-[#181A1D]"
                  >
                    {{ comp }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-4 border-t border-[#181A1D]/15 bg-[#E6E6E1]">
            <p class="font-mono-tech text-[10px] uppercase tracking-wider text-[#52575E] mb-2">
              {{ t('teamPage.relatedServices') }}
            </p>
            <div class="flex flex-wrap gap-1.5">
              <NuxtLink
                v-for="srv in linkedServices(member.relatedServiceIds)"
                :key="srv.id"
                :to="localePath(`/services/${srv.slug}`)"
                class="inline-flex items-center gap-1 px-2.5 py-1 border border-[#181A1D]/30 bg-[#F5F5F2] font-mono-tech text-[11px] text-[#181A1D] hover:bg-[#181A1D] hover:text-[#F5F5F2] transition-colors"
              >
                <span>{{ getLocalizedText(srv.shortTitle, currentLocale) }}</span>
                <ArrowUpRight class="w-3 h-3" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
