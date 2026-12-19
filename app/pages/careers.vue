<script setup lang="ts">
import { ArrowUpRight, CheckCircle2, Search, X } from '@lucide/vue'
import type { CareerPosition, LocaleCode } from '~/types/domain'
import { trapFocusInContainer } from '~/utils/focusTrap'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'
import { isTruthyEnvFlag } from '~/utils/seo'
import { buildJobPostingSchema } from '~/utils/structuredData'
import { careerFormSchema, cvSchema } from '~/utils/submissionSchema'

/**
 * Karrieroldal (/careers) – kizárólag mintaállásokkal, kereséssel és szűréssel,
 * keresőmotorokból tiltott (noindex) állapotban és adatgyűjtés nélküli jelentkezési demóval.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { careers: CAREER_POSITIONS } = await useForgeContent('careers')
const config = useRuntimeConfig()
const live = computed(() => isTruthyEnvFlag(config.public.inquiriesEnabled) && isTruthyEnvFlag(config.public.careersEnabled))
const realCompany = computed(() => isTruthyEnvFlag(config.public.realCompanyMode))
const { trackEvent } = useForgeAnalytics()
const application = reactive({ name: '', email: '', phone: '', message: '' })
const cv = shallowRef<File>()
const acknowledged = ref(false)
const { busy, error, reference, send, reset } = useForgeSubmission()

useForgeSeo(() => ({
  title: t('careersPage.title'),
  description: t('careersPage.subtitle'),
  forceNoIndex: !realCompany.value || !live.value,
  structuredData:
    realCompany.value && live.value
      ? CAREER_POSITIONS.value.map((pos) =>
          buildJobPostingSchema(pos, currentLocale.value, String(config.public.siteUrl || ''), t('brand.name')),
        )
      : null,
}))

const searchQuery = ref('')
const selectedDepartment = ref<string>('all')
const activeDemoRole = ref<CareerPosition | null>(null)
const demoConfirmed = ref(false)
const modalCloseBtnRef = ref<HTMLButtonElement | null>(null)
const modalPanelRef = ref<HTMLElement | null>(null)
const previousFocus = shallowRef<HTMLElement | null>(null)

const departments = computed(() => {
  const map = new Map<string, string>()
  for (const pos of CAREER_POSITIONS.value) {
    map.set(pos.departmentId, getLocalizedText(pos.department, currentLocale.value))
  }
  return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
})

const filteredPositions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return CAREER_POSITIONS.value.filter((pos) => {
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
  previousFocus.value = document.activeElement as HTMLElement | null
  activeDemoRole.value = role
  demoConfirmed.value = false
  Object.assign(application, { name: '', email: '', phone: '', message: '' })
  cv.value = undefined
  acknowledged.value = false
  reset()
  nextTick(() => {
    modalCloseBtnRef.value?.focus()
  })
}

function closeApplyDemo() {
  if (busy.value) return
  activeDemoRole.value = null
  demoConfirmed.value = false
  cv.value = undefined
  Object.assign(application, { name: '', email: '', phone: '', message: '' })
  reset()
  nextTick(() => previousFocus.value?.focus())
}

function selectCv(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  error.value = ''
  cv.value = undefined
  if (!file) return
  if (!cvSchema.safeParse({ name: file.name, sizeBytes: file.size }).success) {
    error.value = 'submissions.invalidCv'
    input.value = ''
    return
  }
  cv.value = file
}

async function submitApplication() {
  if (!activeDemoRole.value || busy.value) return
  const parsed = careerFormSchema.safeParse({ ...application, position: activeDemoRole.value.id })
  if (!parsed.success) { error.value = 'submissions.invalidField'; return }
  if (!acknowledged.value) { error.value = 'inquiryLive.ackRequired'; return }
  const completed = await send({ kind: 'career', locale: currentLocale.value, acknowledged: true, payload: parsed.data,
    ...(cv.value ? { cv: { name: cv.value.name, sizeBytes: cv.value.size } } : {}) }, cv.value)
  if (completed) {
    demoConfirmed.value = true
    trackEvent('career_application_submitted', {
      locale: currentLocale.value,
      mode: 'live',
      positionCode: activeDemoRole.value.code,
      hasCv: Boolean(cv.value),
    })
    Object.assign(application, { name: '', email: '', phone: '', message: '' })
    cv.value = undefined
    acknowledged.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!activeDemoRole.value) return
  if (event.key === 'Escape') {
    closeApplyDemo()
    return
  }
  trapFocusInContainer(event, modalPanelRef.value)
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
          :eyebrow="t(live ? 'submissions.careersTitle' : 'careersPage.eyebrow')"
          :title="t(live ? 'submissions.careersTitle' : 'careersPage.title')"
          :subtitle="t(live ? 'submissions.careersSubtitle' : 'careersPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner v-if="!live" :text="t('careersPage.disclaimer')" />
        <UiForgeMaintenanceNotice />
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
              <span>{{ t(live ? 'submissions.apply' : 'careersPage.demoApply') }}</span>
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
        :aria-label="t(live ? 'submissions.apply' : 'careersPage.demoApplyTitle')"
        class="fixed inset-0 z-50 bg-[#17191C]/90 flex items-center justify-center p-4"
      >
        <div ref="modalPanelRef" class="max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#383D43] bg-[#22252A] p-6 space-y-5">
          <div class="flex items-center justify-between gap-4 border-b border-[#383D43] pb-3">
            <span class="font-mono-tech text-xs uppercase text-[#FF641E]">
              {{ activeDemoRole.code }} {{ live ? '' : '// DEMO' }}
            </span>
            <button
              ref="modalCloseBtnRef"
              type="button"
              class="w-9 h-9 flex items-center justify-center border border-[#383D43] bg-[#17191C] text-[#F5F5F2] hover:border-[#FF641E]"
              :aria-label="t('common.close')"
              :disabled="busy"
              @click="closeApplyDemo"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2]">
              {{ t(live ? 'submissions.apply' : 'careersPage.demoApplyTitle') }}
            </h2>
            <p class="mt-2 text-sm text-[#D4D5D0] leading-relaxed">
              {{ t(live ? 'submissions.careerHint' : 'careersPage.demoApplyText') }}
            </p>
          </div>

          <div class="p-3.5 border border-[#383D43] bg-[#17191C]">
            <span class="font-mono-tech text-[10px] uppercase text-[#A2A8B0] block">
              {{ t(live ? 'submissions.position' : 'careersPage.demoApplyRole') }}
            </span>
            <span class="font-semibold text-sm text-[#F5F5F2]">
              {{ getLocalizedText(activeDemoRole.title, currentLocale) }}
            </span>
          </div>

          <div v-if="demoConfirmed" role="status" class="p-4 border border-[#FF641E] bg-[#17191C] flex items-start gap-3">
            <CheckCircle2 class="w-5 h-5 text-[#FF641E] shrink-0 mt-0.5" aria-hidden="true" />
            <p class="text-sm text-[#F5F5F2]">{{ live ? t('submissions.received', { reference }) : t('careersPage.demoApplySuccess') }}</p>
          </div>

          <form v-if="live && !demoConfirmed" class="space-y-4" @submit.prevent="submitApplication">
            <fieldset :disabled="busy" class="space-y-4">
              <label class="block text-sm text-[#F5F5F2]">{{ t('contactPage.formName') }} *<input v-model="application.name" required autocomplete="name" minlength="2" maxlength="200" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2.5 text-[#F5F5F2] focus:border-[#FF641E]"></label>
              <label class="block text-sm text-[#F5F5F2]">{{ t('contactPage.formEmail') }} *<input v-model="application.email" type="email" required autocomplete="email" maxlength="254" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2.5 text-[#F5F5F2] focus:border-[#FF641E]"></label>
              <label class="block text-sm text-[#F5F5F2]">{{ t('quote.contact.phone') }}<input v-model="application.phone" type="tel" autocomplete="tel" maxlength="24" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2.5 text-[#F5F5F2] focus:border-[#FF641E]"></label>
              <label class="block text-sm text-[#F5F5F2]">{{ t('submissions.coverMessage') }} *<textarea v-model="application.message" required minlength="8" maxlength="5000" rows="3" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2.5 text-[#F5F5F2] focus:border-[#FF641E]" /></label>
              <label class="block text-sm text-[#F5F5F2]">{{ t('submissions.cv') }}<input type="file" accept=".pdf,application/pdf" class="mt-1 block w-full text-sm" @change="selectCv"></label>
              <label class="flex items-start gap-2 text-sm text-[#D4D5D0]"><input v-model="acknowledged" required type="checkbox" class="mt-1">{{ t('privacy.acknowledge') }}</label>
              <NuxtLink :to="localePath('/privacy')" target="_blank" rel="noopener noreferrer" class="inline-block text-[#FF8A52] text-sm underline">{{ t('privacy.link') }}</NuxtLink>
              <p class="text-xs text-[#A2A8B0] leading-relaxed">{{ t('submissions.nonBindingHint') }}</p>
              <div v-if="error" role="alert" class="p-3 border border-[#FF641E] bg-[#17191C] space-y-2">
                <p class="text-sm text-[#FF8A52]">{{ t(error) }}</p>
                <button type="submit" :disabled="busy" class="font-mono-tech text-xs uppercase font-semibold underline text-[#F5F5F2]">
                  {{ t('submissions.retry') }}
                </button>
              </div>
              <button type="submit" :disabled="busy" class="forge-btn-primary w-full disabled:opacity-50">{{ t(busy ? 'submissions.sending' : 'submissions.send') }}</button>
            </fieldset>
          </form>

          <div class="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" :disabled="busy" class="forge-btn-secondary-dark" @click="closeApplyDemo">
              {{ t('common.close') }}
            </button>
            <button
              v-if="!live && !demoConfirmed"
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
