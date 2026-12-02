<script setup lang="ts">
import { Calendar, Layers, Table2 } from 'lucide-vue-next'
import type { LocaleCode, ProjectMilestone, ProjectPhase } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'
import { calculateMilestonePositions, calculatePhasePositions } from '~/utils/timeline'

/**
 * Adatvezérelt, interaktív projektidővonal komponens (Gantt + mérföldkő-sáv + szöveges alternatíva).
 * A fázissávok pozíciója és szélessége a projekt teljes időtartamából számítódik.
 */
interface Props {
  phases: ProjectPhase[]
  milestones: ProjectMilestone[]
  totalMonths: number
  startDate: string
}

const props = defineProps<Props>()

const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

const viewMode = ref<'chart' | 'table'>('chart')
const selectedPhaseId = ref<string>(props.phases[0]?.id ?? '')

watch(
  () => props.phases,
  (nextPhases) => {
    if (!nextPhases.some((p) => p.id === selectedPhaseId.value)) {
      selectedPhaseId.value = nextPhases[0]?.id ?? ''
    }
  },
)

const phaseLayouts = computed(() =>
  calculatePhasePositions(props.phases, props.totalMonths, props.startDate, currentLocale.value),
)

const milestoneLayouts = computed(() =>
  calculateMilestonePositions(props.milestones, props.totalMonths, currentLocale.value),
)

const selectedLayout = computed(
  () => phaseLayouts.value.find((item) => item.phase.id === selectedPhaseId.value) ?? phaseLayouts.value[0],
)

const selectedMilestoneId = ref<string>(props.milestones[0]?.id ?? '')
const selectedMilestone = computed(
  () => milestoneLayouts.value.find((m) => m.milestone.id === selectedMilestoneId.value) ?? milestoneLayouts.value[0],
)

const monthTicks = computed(() => {
  const safeTotal = Math.max(1, props.totalMonths)
  const step = safeTotal > 16 ? 3 : 2
  const ticks: number[] = []
  for (let m = 0; m <= safeTotal; m += step) {
    ticks.push(m)
  }
  if (ticks[ticks.length - 1] !== safeTotal) {
    ticks.push(safeTotal)
  }
  return ticks
})

function handlePhaseKeydown(event: KeyboardEvent, currentIndex: number) {
  const count = phaseLayouts.value.length
  if (count === 0) return

  let nextIndex = -1
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % count
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + count) % count
  }

  if (nextIndex >= 0) {
    event.preventDefault()
    const target = phaseLayouts.value[nextIndex]
    if (target) {
      selectedPhaseId.value = target.phase.id
      nextTick(() => {
        const btn = document.getElementById(`timeline-phase-btn-${target.phase.id}`)
        btn?.focus()
      })
    }
  }
}

function getBarColorClasses(status: ProjectPhase['status'], isSelected: boolean): string {
  if (isSelected) {
    return 'bg-[#FF641E] text-[#17191C] border-[#FF641E]'
  }
  switch (status) {
    case 'completed':
      return 'bg-[#D4D5D0] text-[#17191C] border-[#D4D5D0] hover:border-[#FF641E]'
    case 'in_progress':
      return 'bg-[#2A2E34] text-[#F5F5F2] border-[#FF641E] hover:bg-[#FF641E]/20'
    case 'planned':
      return 'bg-[#22252A] text-[#D4D5D0] border-[#777D84] border-dashed hover:border-[#F5F5F2]'
  }
}
</script>

<template>
  <div class="border border-[#383D43] bg-[#17191C] text-[#F5F5F2]">
    <!-- Felső vezérlősáv -->
    <div class="px-4 sm:px-6 py-4 border-b border-[#383D43] bg-[#22252A] flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <Calendar class="w-4 h-4 text-[#FF641E] shrink-0" aria-hidden="true" />
        <p class="font-mono-tech text-xs text-[#D4D5D0]">
          {{ t('timeline.notice') }}
        </p>
      </div>

      <div class="inline-flex border border-[#383D43] bg-[#17191C]" role="group" :aria-label="t('timeline.chartView')">
        <button
          type="button"
          class="px-3 py-1.5 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-wider transition-colors"
          :class="viewMode === 'chart' ? 'bg-[#FF641E] text-[#17191C] font-semibold' : 'text-[#D4D5D0] hover:text-[#F5F5F2]'"
          :aria-pressed="viewMode === 'chart'"
          @click="viewMode = 'chart'"
        >
          <Layers class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('timeline.chartView') }}</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-wider transition-colors"
          :class="viewMode === 'table' ? 'bg-[#FF641E] text-[#17191C] font-semibold' : 'text-[#D4D5D0] hover:text-[#F5F5F2]'"
          :aria-pressed="viewMode === 'table'"
          @click="viewMode = 'table'"
        >
          <Table2 class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('timeline.tableView') }}</span>
        </button>
      </div>
    </div>

    <!-- Grafikus nézet -->
    <div v-if="viewMode === 'chart'" class="p-4 sm:p-6 space-y-6">
      <p class="sr-only">{{ t('timeline.keyboardHint') }}</p>

      <!-- Asztali Gantt-rács -->
      <div class="hidden md:block space-y-4">
        <!-- Időtengely skála -->
        <div class="grid grid-cols-12 gap-4 items-end pb-2 border-b border-[#383D43]">
          <div class="col-span-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#A2A8B0]">
            {{ t('timeline.phasesLabel') }} // M00 – M{{ String(totalMonths).padStart(2, '0') }}
          </div>
          <div class="col-span-8 relative h-6">
            <div
              v-for="tick in monthTicks"
              :key="tick"
              class="absolute top-0 -translate-x-1/2 font-mono-tech text-[11px] text-[#A2A8B0]"
              :style="{ left: `${(tick / Math.max(1, totalMonths)) * 100}%` }"
            >
              M{{ String(tick).padStart(2, '0') }}
            </div>
          </div>
        </div>

        <!-- Fázis sávok -->
        <div class="space-y-2.5" role="listbox" :aria-label="t('timeline.phasesLabel')">
          <div
            v-for="(item, index) in phaseLayouts"
            :key="item.phase.id"
            class="grid grid-cols-12 gap-4 items-center"
          >
            <div class="col-span-4 pr-2">
              <button
                :id="`timeline-phase-btn-${item.phase.id}`"
                type="button"
                role="option"
                :aria-selected="selectedPhaseId === item.phase.id"
                class="w-full text-left px-3 py-2 border transition-colors"
                :class="
                  selectedPhaseId === item.phase.id
                    ? 'border-[#FF641E] bg-[#22252A]'
                    : 'border-[#383D43] bg-[#1B1E23] hover:border-[#777D84]'
                "
                @click="selectedPhaseId = item.phase.id"
                @keydown="handlePhaseKeydown($event, index)"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono-tech text-[11px] text-[#FF641E]">{{ item.phase.code }}</span>
                  <span class="font-mono-tech text-[11px] text-[#A2A8B0]">
                    {{ getLocalizedText(item.phase.track, currentLocale) }}
                  </span>
                </div>
                <div class="font-medium text-sm text-[#F5F5F2] mt-0.5 truncate">
                  {{ getLocalizedText(item.phase.title, currentLocale) }}
                </div>
              </button>
            </div>

            <div class="col-span-8 relative h-11 bg-[#22252A]/65 border border-[#383D43]/70">
              <!-- Függőleges segédvonalak -->
              <div
                v-for="tick in monthTicks"
                :key="tick"
                aria-hidden="true"
                class="absolute inset-y-0 border-l border-[#383D43]/45"
                :style="{ left: `${(tick / Math.max(1, totalMonths)) * 100}%` }"
              />

              <button
                type="button"
                tabindex="-1"
                class="absolute top-1.5 bottom-1.5 border px-2.5 flex items-center justify-between text-xs font-mono-tech transition-colors overflow-hidden cursor-pointer"
                :class="getBarColorClasses(item.phase.status, selectedPhaseId === item.phase.id)"
                :style="{
                  left: `${item.leftPercent}%`,
                  width: `${item.widthPercent}%`,
                }"
                :aria-label="getLocalizedText(item.phase.title, currentLocale)"
                @click="selectedPhaseId = item.phase.id"
              >
                <span class="truncate font-semibold">{{ getLocalizedText(item.durationLabel, currentLocale) }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Mérföldkő sáv -->
        <div class="grid grid-cols-12 gap-4 items-center pt-3 border-t border-[#383D43]">
          <div class="col-span-4 font-mono-tech text-xs uppercase tracking-wider text-[#A2A8B0]">
            {{ t('timeline.milestonesLabel') }}
          </div>
          <div class="col-span-8 relative h-10 bg-[#22252A] border border-[#383D43]">
            <button
              v-for="ms in milestoneLayouts"
              :key="ms.milestone.id"
              type="button"
              class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rotate-45 border-2 transition-transform hover:scale-110"
              :class="
                selectedMilestoneId === ms.milestone.id
                  ? 'bg-[#FF641E] border-[#F5F5F2] scale-110 z-10'
                  : ms.milestone.status === 'completed'
                    ? 'bg-[#D4D5D0] border-[#17191C]'
                    : 'bg-[#17191C] border-[#FF641E]'
              "
              :style="{ left: `${ms.leftPercent}%` }"
              :title="`${getLocalizedText(ms.milestone.title, currentLocale)} (${ms.formattedDate})`"
              :aria-label="`${getLocalizedText(ms.milestone.title, currentLocale)} - ${ms.formattedDate}`"
              @click="selectedMilestoneId = ms.milestone.id"
            />
          </div>
        </div>
      </div>

      <!-- Mobilos függőleges idővonal (vízszintes görgetés nélkül) -->
      <div class="md:hidden space-y-3">
        <div
          v-for="item in phaseLayouts"
          :key="item.phase.id"
          class="border transition-colors"
          :class="selectedPhaseId === item.phase.id ? 'border-[#FF641E] bg-[#22252A]' : 'border-[#383D43] bg-[#1B1E23]'"
        >
          <button
            type="button"
            class="w-full text-left p-3.5"
            :aria-expanded="selectedPhaseId === item.phase.id"
            @click="selectedPhaseId = item.phase.id"
          >
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="font-mono-tech text-xs text-[#FF641E]">
                {{ item.phase.code }} · {{ getLocalizedText(item.durationLabel, currentLocale) }}
              </span>
              <UiForgeStatusBadge :status="item.phase.status" />
            </div>
            <p class="font-display text-lg uppercase font-semibold text-[#F5F5F2]">
              {{ getLocalizedText(item.phase.title, currentLocale) }}
            </p>
            <p class="font-mono-tech text-[11px] text-[#A2A8B0] mt-1">
              {{ item.startDateFormatted }} → {{ item.endDateFormatted }}
            </p>
          </button>
        </div>
      </div>

      <!-- Kiválasztott fázis és mérföldkő részletező panel -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-[#383D43]">
        <div v-if="selectedLayout" class="lg:col-span-8 p-5 border border-[#383D43] bg-[#22252A]">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <p class="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#FF641E]">
                {{ t('timeline.selectedPhase') }} // {{ selectedLayout.phase.code }}
              </p>
              <h3 class="font-display text-2xl font-bold uppercase text-[#F5F5F2] mt-1">
                {{ getLocalizedText(selectedLayout.phase.title, currentLocale) }}
              </h3>
            </div>
            <UiForgeStatusBadge :status="selectedLayout.phase.status" />
          </div>

          <p class="text-sm text-[#D4D5D0] leading-relaxed mb-4">
            {{ getLocalizedText(selectedLayout.phase.summary, currentLocale) }}
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 border-y border-[#383D43] text-xs font-mono-tech">
            <div>
              <span class="text-[#A2A8B0] block uppercase">{{ t('timeline.track') }}</span>
              <span class="text-[#F5F5F2]">{{ getLocalizedText(selectedLayout.phase.track, currentLocale) }}</span>
            </div>
            <div>
              <span class="text-[#A2A8B0] block uppercase">{{ t('timeline.period') }}</span>
              <span class="text-[#F5F5F2]">{{ selectedLayout.startDateFormatted }} – {{ selectedLayout.endDateFormatted }}</span>
            </div>
            <div>
              <span class="text-[#A2A8B0] block uppercase">{{ t('timeline.duration') }}</span>
              <span class="text-[#F5F5F2]">{{ getLocalizedText(selectedLayout.durationLabel, currentLocale) }}</span>
            </div>
          </div>

          <div class="mt-4">
            <p class="font-mono-tech text-[11px] uppercase tracking-wider text-[#A2A8B0] mb-2">
              {{ t('timeline.deliverables') }}
            </p>
            <ul class="flex flex-wrap gap-2">
              <li
                v-for="deliv in getLocalizedList(selectedLayout.phase.deliverables, currentLocale)"
                :key="deliv"
                class="px-2.5 py-1 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs text-[#D4D5D0]"
              >
                {{ deliv }}
              </li>
            </ul>
          </div>
        </div>

        <!-- Mérföldkövek lista / aktív mérföldkő -->
        <div class="lg:col-span-4 p-5 border border-[#383D43] bg-[#1B1E23] flex flex-col justify-between">
          <div>
            <p class="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#A2A8B0] mb-3">
              {{ t('timeline.milestonesLabel') }}
            </p>
            <div class="space-y-2">
              <button
                v-for="ms in milestoneLayouts"
                :key="ms.milestone.id"
                type="button"
                class="w-full text-left p-2.5 border transition-colors"
                :class="
                  selectedMilestone?.milestone.id === ms.milestone.id
                    ? 'border-[#FF641E] bg-[#22252A]'
                    : 'border-[#383D43] hover:border-[#777D84]'
                "
                @click="selectedMilestoneId = ms.milestone.id"
              >
                <div class="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                  <span class="text-[#FF641E]">{{ ms.formattedDate }}</span>
                  <span class="text-[#A2A8B0]">{{ t(`status.${ms.milestone.status}`) }}</span>
                </div>
                <p class="text-sm font-medium text-[#F5F5F2] mt-0.5">
                  {{ getLocalizedText(ms.milestone.title, currentLocale) }}
                </p>
                <p
                  v-if="selectedMilestone?.milestone.id === ms.milestone.id"
                  class="text-xs text-[#D4D5D0] mt-1.5 leading-relaxed"
                >
                  {{ getLocalizedText(ms.milestone.description, currentLocale) }}
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Szöveges / táblázatos alternatíva -->
    <div v-else class="p-4 sm:p-6 overflow-x-auto">
      <table class="w-full text-left border-collapse text-sm">
        <thead>
          <tr class="border-b border-[#383D43] font-mono-tech text-xs uppercase text-[#A2A8B0]">
            <th class="py-3 pr-4">Code</th>
            <th class="py-3 pr-4">{{ t('timeline.phasesLabel') }}</th>
            <th class="py-3 pr-4">{{ t('timeline.track') }}</th>
            <th class="py-3 pr-4">{{ t('timeline.period') }}</th>
            <th class="py-3 pr-4">{{ t('timeline.duration') }}</th>
            <th class="py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in phaseLayouts"
            :key="item.phase.id"
            class="border-b border-[#383D43]/60 hover:bg-[#22252A]/60"
          >
            <td class="py-3 pr-4 font-mono-tech text-xs text-[#FF641E]">{{ item.phase.code }}</td>
            <td class="py-3 pr-4 font-medium text-[#F5F5F2]">
              {{ getLocalizedText(item.phase.title, currentLocale) }}
            </td>
            <td class="py-3 pr-4 font-mono-tech text-xs text-[#D4D5D0]">
              {{ getLocalizedText(item.phase.track, currentLocale) }}
            </td>
            <td class="py-3 pr-4 font-mono-tech text-xs text-[#D4D5D0]">
              {{ item.startDateFormatted }} – {{ item.endDateFormatted }}
            </td>
            <td class="py-3 pr-4 font-mono-tech text-xs text-[#D4D5D0]">
              {{ getLocalizedText(item.durationLabel, currentLocale) }}
            </td>
            <td class="py-3">
              <UiForgeStatusBadge :status="item.phase.status" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
