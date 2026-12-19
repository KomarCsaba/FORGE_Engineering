<script setup lang="ts">
import { SUSTAINABILITY_PRINCIPLES } from '~/content/engineering/competencies'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Fenntarthatósági szemlélet oldala (/sustainability).
 * Kizárólag általános mérnöki és életciklus-elveket mutat be, kitalált mérések vagy tanúsítványok nélkül.
 */
const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

useForgeSeo(() => ({
  title: t('sustainabilityPage.title'),
  description: t('sustainabilityPage.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('sustainabilityPage.eyebrow')"
          :title="t('sustainabilityPage.title')"
          :subtitle="t('sustainabilityPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('sustainabilityPage.disclaimer')" />
      </div>
    </section>

    <!-- Életciklus-integrációs SVG diagram -->
    <section class="bg-[#22252A] border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl font-bold uppercase text-[#F5F5F2] mb-6">
          {{ t('sustainabilityPage.diagramTitle') }}
        </h2>
        <div class="border border-[#383D43] bg-[#17191C] p-6">
          <svg viewBox="0 0 1100 240" class="w-full h-auto" role="img" :aria-label="t('sustainabilityPage.diagramTitle')">
            <rect x="20" y="55" width="230" height="120" fill="#22252A" stroke="#FF641E" stroke-width="2" />
            <text x="40" y="95" fill="#FF641E" font-family="monospace" font-size="13">01 // DESIGN</text>
            <text x="40" y="130" fill="#F5F5F2" font-family="sans-serif" font-size="18" font-weight="700">
              {{ t('sustainabilityPage.diagramStages.design') }}
            </text>

            <path d="M250 115H295" stroke="#FF641E" stroke-width="2" />
            <polygon points="295,110 307,115 295,120" fill="#FF641E" />

            <rect x="307" y="55" width="230" height="120" fill="#22252A" stroke="#D4D5D0" stroke-width="2" />
            <text x="327" y="95" fill="#A2A8B0" font-family="monospace" font-size="13">02 // EXECUTION</text>
            <text x="327" y="130" fill="#F5F5F2" font-family="sans-serif" font-size="18" font-weight="700">
              {{ t('sustainabilityPage.diagramStages.execution') }}
            </text>

            <path d="M537 115H582" stroke="#D4D5D0" stroke-width="2" />
            <polygon points="582,110 594,115 582,120" fill="#D4D5D0" />

            <rect x="594" y="55" width="230" height="120" fill="#22252A" stroke="#D4D5D0" stroke-width="2" />
            <text x="614" y="95" fill="#A2A8B0" font-family="monospace" font-size="13">03 // OPERATION</text>
            <text x="614" y="130" fill="#F5F5F2" font-family="sans-serif" font-size="18" font-weight="700">
              {{ t('sustainabilityPage.diagramStages.operation') }}
            </text>

            <path d="M824 115H869" stroke="#FF641E" stroke-width="2" />
            <polygon points="869,110 881,115 869,120" fill="#FF641E" />

            <rect x="881" y="55" width="200" height="120" fill="#22252A" stroke="#FF641E" stroke-width="2" />
            <text x="901" y="95" fill="#FF641E" font-family="monospace" font-size="13">04 // ADAPTATION</text>
            <text x="901" y="130" fill="#F5F5F2" font-family="sans-serif" font-size="17" font-weight="700">
              {{ t('sustainabilityPage.diagramStages.adaptation') }}
            </text>

            <path d="M980 175V212H135V175" stroke="#777D84" stroke-dasharray="6 4" stroke-width="1.5" fill="none" />
          </svg>
        </div>
      </div>
    </section>

    <!-- Hét alapelv -->
    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="item in SUSTAINABILITY_PRINCIPLES"
          :key="item.id"
          class="p-6 border border-[#181A1D]/20 bg-[#F5F5F2] flex flex-col justify-between gap-5"
        >
          <div class="space-y-3">
            <span class="font-mono-tech text-xs font-semibold text-[#9E3304]">{{ item.code }}</span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold uppercase text-[#181A1D]">
              {{ getLocalizedText(item.title, currentLocale) }}
            </h2>
            <p class="text-sm font-medium text-[#181A1D] leading-relaxed">
              {{ getLocalizedText(item.summary, currentLocale) }}
            </p>
            <p class="text-xs text-[#43474D] leading-relaxed">
              {{ getLocalizedText(item.approach, currentLocale) }}
            </p>
          </div>
          <ul class="pt-4 border-t border-[#181A1D]/15 space-y-1.5 text-xs text-[#181A1D]">
            <li v-for="pt in getLocalizedList(item.focusPoints, currentLocale)" :key="pt" class="flex items-start gap-2">
              <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
              <span>{{ pt }}</span>
            </li>
          </ul>
        </article>
      </div>
    </section>
  </div>
</template>
