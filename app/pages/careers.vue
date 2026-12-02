<script setup lang="ts">
import { ArrowUpRight, CheckCircle2, Search, X } from 'lucide-vue-next'
import { CAREER_POSITIONS } from '~/content'
import type { CareerPosition, LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Karrieroldal (/careers) – kizárólag mintaállásokkal, kereséssel és szűréssel,
 * keresőmotorokból tiltott (noindex) állapotban és adatgyűjtés nélküli jelentkezési demóval.
 */
const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

useForgeSeo(() => ({
  title: t('careersPage.title'),
  description: t('careersPage.subtitle'),
  forceNoIndex: true,
}))

const searchQuery = ref('')
const selectedDepartment = ref<string>('all')
const activeDemoRole = ref<CareerPosition | null>(null)
const demoConfirmed = ref(false)
const modalCloseBtnRef = ref<HTMLButtonElement | null>(null)

const departments = computed(() => {
  const map = new Map<string, string>()
  for (const pos of CAREER_POSITIONS) {
    map.set(pos.departmentId, getLocalizedText(pos.department, currentLocale.value))
  }
  return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
})

const filteredPositions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return CAREER_POSITIONS.filter((pos) => {
    if (selectedDepartment.value !== 'all' && pos.departmentId !== selectedDepartment.value) {
      return false
    }
    if (q) {
      const title = getLocalizedText(pos.title, currentLocale.value).toLowerCase()
      const summary = getLocalizedText(pos.summary, currentLocale.value).toLowerCase()
      return title.includes(q) || summary.includes(q) || pos.code.toLowerCase().includes(q)
    }
    return true
  })
})

function openApplyDemo(role: CareerPosition) {
  activeDemoRole.value = role
  demoConfirmed.value = false
  nextTick(() => {
    modalCloseBtnRef.value?.focus()
  })
}

function closeApplyDemo() {
  activeDemoRole.value = null
  demoConfirmed.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeDemoRole.value) {
    closeApplyDemo()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('careersPage.eyebrow')"
          :title="t('careersPage.title')"
          :subtitle="t('careersPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('careersPage.disclaimer')" />
      </div>
    </section>

    <section class="bg-[#17191C] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <!-- Kereső és szakterület szűrő -->
        <div class="p-4 border border-[#383D43] bg-[#22252A] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div class="md:col-span-6 relative">
            <Search class="w-4 h-4 text-[#A2A8B0] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label for="career-search" class="sr-only">{{ t('common.search') }}</label>
            <input
              id="career-search"
              v-model="searchQuery"
              type="search"
              :placeholder="t('careersPage.searchPlaceholder')"
              class="w-full pl-10 pr-4 py-2.5 bg-[#17191C] border border-[#383D43] text-sm text-[#F5F5F2] focus:border-[#FF641E]"
            >
          </div>

          <div class="md:col-span-6 flex flex-wrap gap-2">
            <button
              type="button"
              class="px-3 py-2 border font-mono-tech text-xs uppercase transition-colors"
              :class="
                selectedDepartment === 'all'
                  ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C] font-semibold'
                  : 'border-[#383D43] bg-[#17191C] text-[#D4D5D0]'
              "
              @click="selectedDepartment = 'all'"
            >
              {{ t('careersPage.allDepartments') }}
            </button>
            <button
              v-for="dept in departments"
              :key="dept.id"
              type="button"
              class="px-3 py-2 border font-mono-tech text-xs uppercase transition-colors"
              :class="
                selectedDepartment === dept.id
                  ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C] font-semibold'
                  : 'border-[#383D43] bg-[#17191C] text-[#D4D5D0]'
              "
              @click="selectedDepartment = dept.id"
            >
              {{ dept.label }}
            </button>
          </div>
        </div>

        <!-- Mintaállások listája -->
        <div v-if="filteredPositions.length === 0" class="p-10 border border-[#383D43] bg-[#22252A] text-center">
          <p class="font-display text-2xl uppercase text-[#F5F5F2]">{{ t('common.noResults') }}</p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article
            v-for="role in filteredPositions"
            :key="role.id"
            class="border border-[#383D43] bg-[#22252A] p-6 flex flex-col justify-between gap-6"
          >
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs">
                <span class="text-[#FF641E] font-semibold">{{ role.code }}</span>
                <span class="px-2 py-0.5 border border-[#383D43] bg-[#17191C] text-[#A2A8B0]">
                  {{ getLocalizedText(role.department, currentLocale) }}
                </span>
              </div>

              <div>
                <h2 class="font-display text-3xl font-bold uppercase text-[#F5F5F2]">
                  {{ getLocalizedText(role.title, currentLocale) }}
                </h2>
                <p class="font-mono-tech text-xs text-[#A2A8B0] mt-1">
                  {{ getLocalizedText(role.location, currentLocale) }} ·
                  {{ getLocalizedText(role.employmentType, currentLocale) }} ·
                  {{ getLocalizedText(role.experienceLevel, currentLocale) }}
                </p>
              </div>

              <p class="text-sm text-[#D4D5D0] leading-relaxed">
                {{ getLocalizedText(role.summary, currentLocale) }}
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#383D43]">
                <div>
                  <h3 class="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF641E] mb-2">
                    {{ t('careersPage.responsibilities') }}
                  </h3>
                  <ul class="space-y-1.5 text-xs text-[#D4D5D0]">
                    <li v-for="item in getLocalizedList(role.responsibilities, currentLocale)" :key="item">
                      · {{ item }}
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-2">
                    {{ t('careersPage.requirements') }}
                  </h3>
                  <ul class="space-y-1.5 text-xs text-[#D4D5D0]">
                    <li v-for="item in getLocalizedList(role.requirements, currentLocale)" :key="item">
                      · {{ item }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="forge-btn-primary w-full justify-between"
              @click="openApplyDemo(role)"
            >
              <span>{{ t('careersPage.demoApply') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        </div>
      </div>
    </section>

    <!-- Demonstrációs jelentkezési modális ablak (adatfeltöltés nélkül) -->
    <Teleport to="body">
      <div
        v-if="activeDemoRole"
        role="dialog"
        aria-modal="true"
        :aria-label="t('careersPage.demoApplyTitle')"
        class="fixed inset-0 z-50 bg-[#17191C]/90 flex items-center justify-center p-4"
      >
        <div class="max-w-lg w-full border border-[#383D43] bg-[#22252A] p-6 space-y-5">
          <div class="flex items-center justify-between gap-4 border-b border-[#383D43] pb-3">
            <span class="font-mono-tech text-xs uppercase text-[#FF641E]">
              {{ activeDemoRole.code }} // DEMO
            </span>
            <button
              ref="modalCloseBtnRef"
              type="button"
              class="w-9 h-9 flex items-center justify-center border border-[#383D43] bg-[#17191C] text-[#F5F5F2] hover:border-[#FF641E]"
              :aria-label="t('common.close')"
              @click="closeApplyDemo"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2]">
              {{ t('careersPage.demoApplyTitle') }}
            </h2>
            <p class="mt-2 text-sm text-[#D4D5D0] leading-relaxed">
              {{ t('careersPage.demoApplyText') }}
            </p>
          </div>

          <div class="p-3.5 border border-[#383D43] bg-[#17191C]">
            <span class="font-mono-tech text-[10px] uppercase text-[#A2A8B0] block">
              {{ t('careersPage.demoApplyRole') }}
            </span>
            <span class="font-semibold text-sm text-[#F5F5F2]">
              {{ getLocalizedText(activeDemoRole.title, currentLocale) }}
            </span>
          </div>

          <div v-if="demoConfirmed" class="p-4 border border-[#FF641E] bg-[#17191C] flex items-start gap-3">
            <CheckCircle2 class="w-5 h-5 text-[#FF641E] shrink-0 mt-0.5" aria-hidden="true" />
            <p class="text-sm text-[#F5F5F2]">{{ t('careersPage.demoApplySuccess') }}</p>
          </div>

          <div class="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" class="forge-btn-secondary-dark" @click="closeApplyDemo">
              {{ t('common.close') }}
            </button>
            <button
              v-if="!demoConfirmed"
              type="button"
              class="forge-btn-primary"
              @click="demoConfirmed = true"
            >
              {{ t('careersPage.demoApplyConfirm') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
