<script setup lang="ts">
import { CheckCircle2, FileText, Layers } from 'lucide-vue-next'
import type { LocaleCode } from '~/types/domain'
import type { QuoteSelection, ReadinessAssessment } from '~/types/quote'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Interaktív projekt-előkészítési összesítő modul.
 * Determinisztikus szabályok alapján megjeleníti a méretkategóriát, a következő fázisokat
 * és az ajánlott előkészítési dokumentumlistát – valódi mérnöki szakvélemény nélkül.
 */
interface Props {
  selection: QuoteSelection
  assessment: ReadinessAssessment
}

defineProps<Props>()

const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
</script>

<template>
  <aside
    class="border border-[#383D43] bg-[#22252A] text-[#F5F5F2]"
    :aria-label="t('quote.readinessModule.title')"
  >
    <div class="px-5 py-4 border-b border-[#383D43] bg-[#17191C]">
      <div class="flex items-center gap-2 mb-1">
        <span class="w-2 h-2 bg-[#FF641E]" aria-hidden="true" />
        <p class="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#FF641E]">
          {{ t('quote.readinessModule.eyebrow') }}
        </p>
      </div>
      <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2]">
        {{ t('quote.readinessModule.title') }}
      </h2>
      <p class="mt-1.5 text-xs text-[#A2A8B0] leading-relaxed">
        {{ t('quote.readinessModule.notice') }}
      </p>
    </div>

    <div class="p-5 space-y-6">
      <!-- Fő mutatók -->
      <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
        <div class="p-3 border border-[#383D43] bg-[#17191C]">
          <span class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] block">
            {{ t('quote.readinessModule.selectedServices') }}
          </span>
          <span class="font-display text-2xl font-bold text-[#F5F5F2] mt-0.5 block">
            {{ assessment.selectedServiceCount }}
          </span>
          <div v-if="selection.services.length > 0" class="mt-2 flex flex-wrap gap-1">
            <span
              v-for="srv in selection.services"
              :key="srv"
              class="px-2 py-0.5 bg-[#22252A] border border-[#383D43] font-mono-tech text-[10px] text-[#D4D5D0]"
            >
              {{ t(`quote.servicesList.${srv}`) }}
            </span>
          </div>
        </div>

        <div class="p-3 border border-[#383D43] bg-[#17191C]">
          <span class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] block">
            {{ t('quote.readinessModule.sizeCategory') }}
          </span>
          <span class="font-mono-tech text-xs font-semibold text-[#F5F5F2] mt-1 block">
            {{ t(`sizeCategories.${assessment.sizeCategory}`) }}
          </span>
        </div>

        <div class="p-3 border border-[#383D43] bg-[#17191C]">
          <span class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] block">
            {{ t('quote.readinessModule.readinessLevel') }}
          </span>
          <span class="font-mono-tech text-xs font-semibold text-[#FF641E] mt-1 block">
            {{ t(`quote.readinessStages.${assessment.readinessStage}.title`) }}
          </span>
        </div>
      </div>

      <!-- Projektfázis-folyamatábra -->
      <div>
        <div class="flex items-center gap-2 mb-3">
          <Layers class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
          <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#D4D5D0]">
            {{ t('quote.readinessModule.nextPhases') }}
          </h3>
        </div>
        <ol class="space-y-2">
          <li
            v-for="phase in assessment.nextPhases"
            :key="phase.code"
            class="p-3 border text-xs transition-colors"
            :class="
              phase.status === 'active_focus'
                ? 'border-[#FF641E] bg-[#17191C]'
                : phase.status === 'completed_concept'
                  ? 'border-[#383D43] bg-[#1B1E23] opacity-75'
                  : 'border-[#383D43]/70 bg-[#17191C]/50'
            "
          >
            <div class="flex items-center justify-between gap-2 font-mono-tech">
              <span
                class="font-semibold"
                :class="phase.status === 'active_focus' ? 'text-[#FF641E]' : 'text-[#A2A8B0]'"
              >
                {{ phase.code }} // {{ getLocalizedText(phase.title, currentLocale) }}
              </span>
              <CheckCircle2
                v-if="phase.status === 'completed_concept'"
                class="w-3.5 h-3.5 text-[#D4D5D0]"
                aria-hidden="true"
              />
            </div>
            <p class="mt-1 text-[#A2A8B0] leading-relaxed">
              {{ getLocalizedText(phase.note, currentLocale) }}
            </p>
          </li>
        </ol>
      </div>

      <!-- Általános előkészítési dokumentumok listája -->
      <div>
        <div class="flex items-center gap-2 mb-2.5">
          <FileText class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
          <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#D4D5D0]">
            {{ t('quote.readinessModule.recommendedDocs') }}
          </h3>
        </div>
        <ul class="space-y-1.5 text-xs text-[#D4D5D0]">
          <li
            v-for="doc in getLocalizedList(assessment.recommendedDocuments, currentLocale)"
            :key="doc"
            class="flex items-start gap-2"
          >
            <span class="w-1.5 h-1.5 bg-[#FF641E] mt-1.5 shrink-0" aria-hidden="true" />
            <span>{{ doc }}</span>
          </li>
        </ul>
      </div>

      <!-- Koordinációs fókusz -->
      <div class="p-3.5 border-l-2 border-[#FF641E] bg-[#17191C]">
        <span class="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF641E] block mb-1">
          {{ t('quote.readinessModule.focusLabel') }}
        </span>
        <p class="text-xs text-[#D4D5D0] leading-relaxed">
          {{ getLocalizedText(assessment.coordinationFocus, currentLocale) }}
        </p>
      </div>
    </div>
  </aside>
</template>
