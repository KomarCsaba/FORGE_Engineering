<script setup lang="ts">
import { ArrowDown, ArrowUpRight } from '@lucide/vue'
import { CONSTRUCTION_PROCESS_PHASES } from '~/content/engineering/competencies'
import { pickByIds } from '~/utils/contentQueries'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * A kivitelezés nyolc fázisú folyamata (/process) interaktív ugrási navigációval.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { services } = await useForgeContent('services')
const linkedServices = (ids: string[]) => pickByIds(services.value, ids)

useForgeSeo(() => ({
  title: t('processPage.title'),
  description: t('processPage.subtitle'),
}))

const activeJumpId = ref<string>('phase-01')

function scrollToPhase(phaseId: string) {
  activeJumpId.value = phaseId
  if (import.meta.client) {
    const el = document.getElementById(phaseId)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <UiForgeSectionHeader
          :eyebrow="t('processPage.eyebrow')"
          :title="t('processPage.title')"
          :subtitle="t('processPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />

        <!-- Interaktív folyamatábra az oldalon belüli navigációhoz -->
        <div class="p-5 border border-[#383D43] bg-[#22252A]">
          <p class="font-mono-tech text-xs uppercase tracking-wider text-[#FF641E] mb-4">
            {{ t('processPage.jumpPrompt') }}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              v-for="phase in CONSTRUCTION_PROCESS_PHASES"
              :key="phase.id"
              type="button"
              class="p-3.5 border text-left transition-colors flex items-start justify-between gap-2"
              :class="
                activeJumpId === phase.id
                  ? 'border-[#FF641E] bg-[#17191C] text-[#F5F5F2]'
                  : 'border-[#383D43] bg-[#1B1E23] text-[#D4D5D0] hover:border-[#F5F5F2]'
              "
              @click="scrollToPhase(phase.id)"
            >
              <div>
                <span class="font-mono-tech text-xs text-[#FF641E] block">{{ phase.number }}</span>
                <span class="font-display text-lg font-bold uppercase mt-0.5 block">
                  {{ getLocalizedText(phase.title, currentLocale) }}
                </span>
              </div>
              <ArrowDown class="w-4 h-4 text-[#A2A8B0] shrink-0 mt-1" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Váltakozó szerkesztett fázis-szakaszok -->
    <div>
      <section
        v-for="(phase, idx) in CONSTRUCTION_PROCESS_PHASES"
        :id="phase.id"
        :key="phase.id"
        class="border-b py-12 lg:py-16 scroll-mt-28"
        :class="
          idx % 2 === 0
            ? 'bg-[#F1F1ED] text-[#181A1D] border-[#C6C8C2]'
            : 'bg-[#17191C] text-[#F5F5F2] border-[#383D43]'
        "
      >
        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-5 space-y-3">
            <span class="font-display text-5xl sm:text-6xl font-bold text-[#FF641E]">
              {{ phase.number }}
            </span>
            <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase leading-tight">
              {{ getLocalizedText(phase.title, currentLocale) }}
            </h2>
            <p
              class="text-base leading-relaxed"
              :class="idx % 2 === 0 ? 'text-[#43474D]' : 'text-[#D4D5D0]'"
            >
              {{ getLocalizedText(phase.summary, currentLocale) }}
            </p>
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              class="p-5 border"
              :class="idx % 2 === 0 ? 'border-[#181A1D]/20 bg-[#F5F5F2]' : 'border-[#383D43] bg-[#22252A]'"
            >
              <h3 class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FF641E] mb-3">
                {{ t('processPage.tasks') }}
              </h3>
              <ul class="space-y-2 text-xs leading-relaxed">
                <li v-for="task in getLocalizedList(phase.tasks, currentLocale)" :key="task" class="flex items-start gap-2">
                  <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
                  <span>{{ task }}</span>
                </li>
              </ul>
            </div>

            <div
              class="p-5 border"
              :class="idx % 2 === 0 ? 'border-[#181A1D]/20 bg-[#F5F5F2]' : 'border-[#383D43] bg-[#22252A]'"
            >
              <h3 class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FF641E] mb-3">
                {{ t('processPage.participants') }}
              </h3>
              <ul class="space-y-2 text-xs leading-relaxed">
                <li v-for="part in getLocalizedList(phase.participants, currentLocale)" :key="part" class="flex items-start gap-2">
                  <span class="w-1.5 h-1.5 bg-[#777D84] mt-1.5 shrink-0" aria-hidden="true" />
                  <span>{{ part }}</span>
                </li>
              </ul>
            </div>

            <div
              class="p-5 border flex flex-col justify-between gap-4"
              :class="idx % 2 === 0 ? 'border-[#181A1D]/20 bg-[#F5F5F2]' : 'border-[#383D43] bg-[#22252A]'"
            >
              <div>
                <h3 class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FF641E] mb-3">
                  {{ t('processPage.deliverables') }}
                </h3>
                <ul class="space-y-2 text-xs leading-relaxed">
                  <li v-for="del in getLocalizedList(phase.deliverables, currentLocale)" :key="del" class="flex items-start gap-2">
                    <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
                    <span>{{ del }}</span>
                  </li>
                </ul>
              </div>

              <div class="pt-3 border-t" :class="idx % 2 === 0 ? 'border-[#181A1D]/15' : 'border-[#383D43]'">
                <p class="font-mono-tech text-[10px] uppercase text-[#A2A8B0] mb-1.5">
                  {{ t('processPage.relatedServices') }}
                </p>
                <div class="flex flex-wrap gap-1.5">
                  <NuxtLink
                    v-for="srv in linkedServices(phase.relatedServiceIds)"
                    :key="srv.id"
                    :to="localePath(`/services/${srv.slug}`)"
                    class="inline-flex items-center gap-1 px-2 py-1 border font-mono-tech text-[10px] uppercase transition-colors"
                    :class="
                      idx % 2 === 0
                        ? 'border-[#181A1D]/30 hover:bg-[#181A1D] hover:text-[#F5F5F2]'
                        : 'border-[#383D43] hover:border-[#FF641E] hover:text-[#FF641E]'
                    "
                  >
                    <span>{{ getLocalizedText(srv.shortTitle, currentLocale) }}</span>
                    <ArrowUpRight class="w-3 h-3" aria-hidden="true" />
                  </NuxtLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
