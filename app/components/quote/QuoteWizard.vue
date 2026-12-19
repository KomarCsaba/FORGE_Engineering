<script setup lang="ts">
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FilePlus2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from '@lucide/vue'
import { useQuoteStore } from '~/stores/quote'
import type { LocaleCode } from '~/types/domain'
import type { InquiryDraft } from '~/types/inquiries'
import type {
  QuoteBudgetBand,
  QuoteCurrentStatus,
  QuoteProjectType,
  QuoteReadinessStage,
  QuoteServiceOption,
} from '~/types/quote'
import { formatAreaSqm, formatFileSize, getLocalizedText } from '~/utils/formatting'
import { validateQuoteStepsRange } from '~/utils/quoteValidation'

/**
 * 8 lépéses B2B ajánlatkérési varázsló.
 * Mezőszintű validációval, visszalépési lehetőséggel, fájlmetaadat-demonstrációval
 * és beépített projekt-előkészítési összesítővel.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const quoteStore = useQuoteStore()

const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const stepHeadingRef = ref<HTMLElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const config = useRuntimeConfig()
const live = computed(() => String(config.public.inquiriesEnabled) === 'true')
const submitting = ref(false)
const submitError = ref('')
const acknowledged = ref(false)
const localFiles = new Map<string, File>()
let pending: { snapshot: string; draft: InquiryDraft; uploaded: Set<string> } | undefined
const { trackEvent } = useForgeAnalytics()

onMounted(() => {
  quoteStore.restoreScopingDraft()
  if (route.query.service) {
    quoteStore.applyPreselectedServiceFromQuery(route.query.service)
  }
  trackEvent('quote_started', {
    locale: currentLocale.value,
    ...(typeof route.query.service === 'string' ? { preselectedService: route.query.service } : {}),
  })
})

watch(
  () => [quoteStore.currentStep, quoteStore.highestUnlockedStep, quoteStore.selection],
  () => {
    if (import.meta.client) {
      quoteStore.persistScopingDraft()
    }
  },
  { deep: true },
)

watch(
  () => route.query.service,
  (val) => {
    if (val) {
      quoteStore.applyPreselectedServiceFromQuery(val)
    }
  },
)

const projectTypes: QuoteProjectType[] = [
  'industrial_facility',
  'logistics_hub',
  'commercial_property',
  'office_building',
  'residential_development',
  'renovation',
  'engineering_design',
  'other',
]

const serviceOptions: QuoteServiceOption[] = [
  'design',
  'general_contracting',
  'structural_works',
  'project_management',
  'technical_coordination',
  'building_modernization',
  'cost_planning',
]

const currentStatuses: QuoteCurrentStatus[] = [
  'site_selected',
  'land_acquisition',
  'existing_building',
  'concept_phase',
  'tender_preparation',
]

const budgetBands: QuoteBudgetBand[] = ['tier_1', 'tier_2', 'tier_3', 'tier_4', 'undecided']

const readinessStages: QuoteReadinessStage[] = [
  'initial_idea',
  'concept_ready',
  'design_in_progress',
  'execution_plans_ready',
  'contractor_selection',
]

const builtInSampleDocs = [
  { name: 'FORGE_Demo_Site_Layout.pdf', sizeBytes: 1_840_000, mimeType: 'application/pdf' },
  { name: 'FORGE_Demo_Structural_Grid.dwg', sizeBytes: 3_420_000, mimeType: 'application/acad' },
  { name: 'FORGE_Demo_BIM_Coordination.ifc', sizeBytes: 4_150_000, mimeType: 'application/x-step' },
  { name: 'FORGE_Demo_Space_Program.xlsx', sizeBytes: 512_000, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
]

const progressPercent = computed(() => Math.round((quoteStore.currentStep / 8) * 100))

const FIELD_INPUT_IDS: Record<string, string> = {
  location: 'quote-location',
  floorArea: 'quote-floor-area',
  siteArea: 'quote-site-area',
  currentStatus: 'quote-current-status',
  plannedStart: 'quote-start-month',
  targetCompletion: 'quote-end-month',
  companyName: 'quote-company',
  contactName: 'quote-contact-name',
  role: 'quote-role',
  email: 'quote-email',
  phone: 'quote-phone',
}

function focusStepHeading() {
  nextTick(() => {
    stepHeadingRef.value?.focus()
  })
}

function focusFirstInvalidField() {
  nextTick(() => {
    for (const [key, domId] of Object.entries(FIELD_INPUT_IDS)) {
      if (quoteStore.stepErrors[key]) {
        const el = document.getElementById(domId)
        if (el) {
          const inner = el.matches('input, select, textarea, button')
            ? el
            : el.querySelector<HTMLElement>('input, select, textarea, button')
          ;(inner ?? el).focus()
          return
        }
      }
    }
    stepHeadingRef.value?.focus()
  })
}

async function handleNext() {
  if (submitting.value) return
  if (live.value && quoteStore.currentStep === 7) {
    const validation = validateQuoteStepsRange(quoteStore.selection)
    if (!validation.valid) {
      quoteStore.validateAndAdvance()
      focusFirstInvalidField()
      return
    }
    if (!acknowledged.value) {
      submitError.value = 'inquiryLive.ackRequired'
      return
    }
    if (quoteStore.selection.documents.some(doc => !localFiles.has(doc.id))) {
      submitError.value = 'inquiryLive.missingFiles'
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      submitError.value = 'inquiryLive.networkError'
      return
    }
    submitting.value = true
    submitError.value = ''
    try {
      const body = { locale: currentLocale.value, selection: quoteStore.selection, acknowledged: true }
      const snapshot = JSON.stringify(body)
      if (!pending || pending.snapshot !== snapshot) {
        const draft = await $fetch<InquiryDraft>('/api/forge/inquiries', {
          method: 'POST',
          body,
          timeout: 30000,
        })
        pending = { snapshot, draft, uploaded: new Set() }
      }
      for (const upload of pending.draft.uploads) {
        if (pending.uploaded.has(upload.clientId)) continue
        const file = localFiles.get(upload.clientId)
        if (!file) throw new Error('Missing local file')
        const formData = new FormData()
        formData.append('cacheControl', '0')
        formData.append('', new Blob([file], { type: 'application/octet-stream' }), file.name)
        const response = await fetch(upload.url, {
          method: 'PUT', body: formData, headers: { 'x-upsert': 'false' },
          signal: AbortSignal.timeout(120000),
        })
        // A retry can find the object from a previous interrupted response.
        if (!response.ok && response.status !== 409) {
          const failure = await response.json().catch(() => ({})) as { error?: string; code?: string }
          const duplicate = failure.error === 'Duplicate' || failure.code === 'ResourceAlreadyExists'
          if (!duplicate) {
            if ([400, 401, 403, 404].includes(response.status)) pending = undefined
            throw Object.assign(new Error('Upload failed'), { statusCode: response.status })
          }
        }
        pending.uploaded.add(upload.clientId)
      }
      const result = await $fetch<{ reference: string }>('/api/forge/inquiries/finalize', {
        method: 'POST',
        body: { id: pending.draft.id, token: pending.draft.token },
        timeout: 30000,
      })
      quoteStore.confirmationReference = result.reference
      pending = undefined
      localFiles.clear()
      acknowledged.value = false
      const completedPayload = {
        locale: currentLocale.value,
        mode: 'live',
        projectType: quoteStore.selection.projectType,
        serviceCount: quoteStore.selection.services.length,
        budgetBand: quoteStore.selection.budgetBand,
        hasDocuments: quoteStore.selection.documents.length > 0,
      }
      quoteStore.validateAndAdvance()
      trackEvent('quote_submitted', completedPayload)
      focusStepHeading()
    } catch (error) {
      const code = (error as { statusCode?: number }).statusCode
      // 410: draft expired; 422: a file was rejected and removed, so a new draft is needed.
      if (code === 410 || code === 422) pending = undefined
      if (code === 409) pending?.uploaded.clear()
      if (!code || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        submitError.value = 'inquiryLive.networkError'
      } else {
        submitError.value = code === 429 ? 'inquiryLive.rateError' : code === 422 ? 'inquiryLive.invalidFile' : code === 503 ? 'inquiryLive.unavailable' : 'inquiryLive.submitError'
      }
    } finally {
      submitting.value = false
    }
    return
  }
  const previousStep = quoteStore.currentStep
  const demoSnapshot = previousStep === 7
    ? {
        locale: currentLocale.value,
        mode: 'demo',
        projectType: quoteStore.selection.projectType,
        serviceCount: quoteStore.selection.services.length,
        budgetBand: quoteStore.selection.budgetBand,
        hasDocuments: quoteStore.selection.documents.length > 0,
      }
    : null
  const advanced = quoteStore.validateAndAdvance()
  if (advanced) {
    if (previousStep < 7) {
      trackEvent('quote_step_completed', { locale: currentLocale.value, step: previousStep })
    } else if (demoSnapshot) {
      trackEvent('quote_submitted', demoSnapshot)
    }
    focusStepHeading()
  } else {
    focusFirstInvalidField()
  }
}

function handleBack() {
  if (submitting.value) return
  submitError.value = ''
  quoteStore.goBack()
  focusStepHeading()
}

function handleJumpToStep(step: number) {
  if (submitting.value) return
  submitError.value = ''
  quoteStore.goToStep(step)
  focusStepHeading()
}

function addLocalFile(file: File) {
  const added = quoteStore.addDocument({
    name: file.name,
    sizeBytes: file.size,
    mimeType: file.type,
    category: 'local_demo',
  })
  if (added && live.value) {
    const document = quoteStore.selection.documents.at(-1)
    if (document) localFiles.set(document.id, file)
  }
}

function removeLocalFile(id: string) {
  localFiles.delete(id)
  quoteStore.removeDocument(id)
}

function restartQuote() {
  localFiles.clear()
  pending = undefined
  quoteStore.resetQuoteDemo()
}

function handleFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = input.files
  if (!files) return
  for (const file of Array.from(files)) {
    addLocalFile(file)
  }
  input.value = ''
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  const files = event.dataTransfer?.files
  if (!files) return
  for (const file of Array.from(files)) {
    addLocalFile(file)
  }
}

function addBuiltInSample(sample: (typeof builtInSampleDocs)[number]) {
  quoteStore.addDocument({
    name: sample.name,
    sizeBytes: sample.sizeBytes,
    mimeType: sample.mimeType,
    category: 'sample',
  })
}

function getFieldError(field: string): string | null {
  const err = quoteStore.stepErrors[field]
  return err ? getLocalizedText(err, currentLocale.value) : null
}
</script>

<template>
  <div class="space-y-8">
    <!-- Lépésjelző és folyamatjelző sáv -->
    <div class="border border-[#383D43] bg-[#22252A] p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <p class="font-mono-tech text-xs uppercase tracking-[0.12em] text-[#FF641E]">
          {{ t('quote.stepLabel') }} 0{{ quoteStore.currentStep }} {{ t('quote.ofLabel') }} 08 //
          {{ t(`quote.steps.${quoteStore.currentStep}`) }}
        </p>
        <span class="font-mono-tech text-xs text-[#A2A8B0]">{{ progressPercent }}%</span>
      </div>

      <div
        class="w-full h-1.5 bg-[#17191C] overflow-hidden mb-4"
        role="progressbar"
        :aria-label="`${t('quote.stepLabel')} ${quoteStore.currentStep} / 8`"
        :aria-valuenow="progressPercent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="h-full bg-[#FF641E] transition-all duration-200"
          :style="{ width: `${progressPercent}%` }"
        />
      </div>

      <nav aria-label="Quote steps" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
        <button
          v-for="stepNum in 8"
          :key="stepNum"
          type="button"
          :disabled="submitting || stepNum > quoteStore.highestUnlockedStep || (quoteStore.isCompleted && stepNum < 8)"
          class="px-2 py-2 border text-left font-mono-tech text-[11px] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          :class="
            quoteStore.currentStep === stepNum
              ? 'border-[#FF641E] bg-[#17191C] text-[#FF641E] font-semibold'
              : stepNum <= quoteStore.highestUnlockedStep
                ? 'border-[#383D43] bg-[#17191C] text-[#D4D5D0] hover:border-[#F5F5F2]'
                : 'border-[#383D43]/50 bg-[#17191C]/40 text-[#A2A8B0]'
          "
          :aria-current="quoteStore.currentStep === stepNum ? 'step' : undefined"
          @click="handleJumpToStep(stepNum)"
        >
          <span class="block text-[10px] text-[#A2A8B0]">0{{ stepNum }}</span>
          <span class="truncate block">{{ t(`quote.steps.${stepNum}`) }}</span>
        </button>
      </nav>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Fő űrlaplépés oszlop -->
      <div class="lg:col-span-7 border border-[#383D43] bg-[#22252A] p-5 sm:p-8">
        <div
          v-if="quoteStore.draftRestored && quoteStore.currentStep <= 7"
          role="status"
          class="mb-5 p-3.5 border border-[#383D43] bg-[#17191C] flex flex-wrap items-center justify-between gap-3 text-xs text-[#D4D5D0]"
        >
          <span>{{ t('quote.draftRestored') }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 font-mono-tech uppercase text-[#FF641E] hover:underline shrink-0"
            @click="restartQuote"
          >
            <RefreshCw class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('quote.draftClear') }}</span>
          </button>
        </div>

        <h2
          ref="stepHeadingRef"
          tabindex="-1"
          class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-6 focus:outline-none"
        >
          0{{ quoteStore.currentStep }} // {{ t(`quote.steps.${quoteStore.currentStep}`) }}
        </h2>

        <div
          v-if="Object.keys(quoteStore.stepErrors).length > 0 && quoteStore.currentStep <= 7"
          role="alert"
          aria-live="assertive"
          class="mb-5 p-3.5 border border-[#FF641E] bg-[#17191C] flex items-center gap-2.5 text-xs text-[#FF8A52] font-mono-tech"
        >
          <AlertCircle class="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{{ t('quote.validationSummary') }}</span>
        </div>

        <!-- 1. LÉPÉS: PROJEKTTÍPUS -->
        <div v-if="quoteStore.currentStep === 1" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" :aria-label="t('quote.steps.1')">
            <button
              v-for="pt in projectTypes"
              :key="pt"
              type="button"
              role="radio"
              :aria-checked="quoteStore.selection.projectType === pt"
              class="p-4 border text-left transition-colors"
              :class="
                quoteStore.selection.projectType === pt
                  ? 'border-[#FF641E] bg-[#17191C] text-[#F5F5F2]'
                  : 'border-[#383D43] bg-[#1B1E23] text-[#D4D5D0] hover:border-[#D4D5D0]'
              "
              @click="quoteStore.setProjectType(pt)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-xl font-bold uppercase">
                  {{ t(`quote.projectTypes.${pt}.title`) }}
                </span>
                <span
                  class="w-4 h-4 border flex items-center justify-center shrink-0"
                  :class="quoteStore.selection.projectType === pt ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C]' : 'border-[#777D84]'"
                >
                  <Check v-if="quoteStore.selection.projectType === pt" class="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
              <p class="mt-1.5 text-xs text-[#A2A8B0] leading-relaxed">
                {{ t(`quote.projectTypes.${pt}.desc`) }}
              </p>
            </button>
          </div>
          <p v-if="getFieldError('projectType')" class="flex items-center gap-2 text-xs text-[#FF8A52] font-mono-tech">
            <AlertCircle class="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{{ getFieldError('projectType') }}</span>
          </p>
        </div>

        <!-- 2. LÉPÉS: IGÉNYELT SZOLGÁLTATÁSOK -->
        <div v-else-if="quoteStore.currentStep === 2" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              v-for="srv in serviceOptions"
              :key="srv"
              type="button"
              role="checkbox"
              :aria-checked="quoteStore.selection.services.includes(srv)"
              class="p-4 border text-left flex items-center justify-between gap-3 transition-colors"
              :class="
                quoteStore.selection.services.includes(srv)
                  ? 'border-[#FF641E] bg-[#17191C] text-[#F5F5F2]'
                  : 'border-[#383D43] bg-[#1B1E23] text-[#D4D5D0] hover:border-[#D4D5D0]'
              "
              @click="quoteStore.toggleService(srv)"
            >
              <span class="font-medium text-sm">{{ t(`quote.servicesList.${srv}`) }}</span>
              <span
                class="w-5 h-5 border flex items-center justify-center shrink-0"
                :class="quoteStore.selection.services.includes(srv) ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C]' : 'border-[#777D84]'"
              >
                <Check v-if="quoteStore.selection.services.includes(srv)" class="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
          <p v-if="getFieldError('services')" class="flex items-center gap-2 text-xs text-[#FF8A52] font-mono-tech">
            <AlertCircle class="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{{ getFieldError('services') }}</span>
          </p>
        </div>

        <!-- 3. LÉPÉS: PROJEKTADATOK -->
        <div v-else-if="quoteStore.currentStep === 3" class="space-y-5">
          <div>
            <label for="quote-location" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
              {{ t('quote.fields.location') }} *
            </label>
            <input
              id="quote-location"
              v-model="quoteStore.selection.location"
              type="text"
              :placeholder="t('quote.fields.locationPlaceholder')"
              :aria-invalid="!!getFieldError('location')"
              :aria-describedby="getFieldError('location') ? 'quote-error-location' : undefined"
              class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
              @input="quoteStore.clearFieldError('location')"
            >
            <p v-if="getFieldError('location')" id="quote-error-location" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
              {{ getFieldError('location') }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="quote-floor-area" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.fields.floorArea') }} *
              </label>
              <input
                id="quote-floor-area"
                v-model.number="quoteStore.selection.floorArea"
                type="number"
                min="100"
                step="50"
                placeholder="12000"
                :aria-invalid="!!getFieldError('floorArea')"
                :aria-describedby="getFieldError('floorArea') ? 'quote-error-floor-area' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm font-mono-tech focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('floorArea')"
              >
              <p v-if="getFieldError('floorArea')" id="quote-error-floor-area" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('floorArea') }}
              </p>
            </div>

            <div>
              <label for="quote-site-area" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.fields.siteArea') }}
              </label>
              <input
                id="quote-site-area"
                v-model.number="quoteStore.selection.siteArea"
                type="number"
                min="100"
                step="100"
                placeholder="25000"
                :aria-invalid="!!getFieldError('siteArea')"
                :aria-describedby="getFieldError('siteArea') ? 'quote-error-site-area' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm font-mono-tech focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('siteArea')"
              >
              <p v-if="getFieldError('siteArea')" id="quote-error-site-area" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('siteArea') }}
              </p>
            </div>
          </div>

          <div>
            <label for="quote-current-status" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
              {{ t('quote.fields.currentStatus') }} *
            </label>
            <select
              id="quote-current-status"
              v-model="quoteStore.selection.currentStatus"
              :aria-invalid="!!getFieldError('currentStatus')"
              :aria-describedby="getFieldError('currentStatus') ? 'quote-error-current-status' : undefined"
              class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
              @change="quoteStore.clearFieldError('currentStatus')"
            >
              <option value="" disabled>-- {{ t('quote.fields.currentStatus') }} --</option>
              <option v-for="st in currentStatuses" :key="st" :value="st">
                {{ t(`quote.currentStatuses.${st}`) }}
              </option>
            </select>
            <p v-if="getFieldError('currentStatus')" id="quote-error-current-status" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
              {{ getFieldError('currentStatus') }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="quote-start-month" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.fields.plannedStart') }} *
              </label>
              <QuoteMonthPicker id="quote-start-month" v-model="quoteStore.selection.plannedStart" :invalid="!!getFieldError('plannedStart')" @update:model-value="quoteStore.clearFieldError('plannedStart')" />
              <p v-if="getFieldError('plannedStart')" id="quote-error-planned-start" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('plannedStart') }}
              </p>
            </div>

            <div>
              <label for="quote-end-month" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.fields.targetCompletion') }} *
              </label>
              <QuoteMonthPicker id="quote-end-month" v-model="quoteStore.selection.targetCompletion" :invalid="!!getFieldError('targetCompletion')" @update:model-value="quoteStore.clearFieldError('targetCompletion')" />
              <p v-if="getFieldError('targetCompletion')" id="quote-error-target-completion" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('targetCompletion') }}
              </p>
            </div>
          </div>

          <div>
            <label for="quote-budget-band" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
              {{ t(live ? 'inquiryLive.budgetBand' : 'quote.fields.budgetBand') }}
            </label>
            <select
              id="quote-budget-band"
              v-model="quoteStore.selection.budgetBand"
              class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
            >
              <option v-for="band in budgetBands" :key="band" :value="band">
                {{ t(`${live ? 'inquiryLive' : 'quote'}.budgetBands.${band}`) }}
              </option>
            </select>
          </div>
        </div>

        <!-- 4. LÉPÉS: PROJEKT ELŐKÉSZÍTETTSÉGE -->
        <div v-else-if="quoteStore.currentStep === 4" class="space-y-4">
          <div class="space-y-2.5" role="radiogroup" :aria-label="t('quote.steps.4')">
            <button
              v-for="stage in readinessStages"
              :key="stage"
              type="button"
              role="radio"
              :aria-checked="quoteStore.selection.readiness === stage"
              class="w-full p-4 border text-left transition-colors"
              :class="
                quoteStore.selection.readiness === stage
                  ? 'border-[#FF641E] bg-[#17191C] text-[#F5F5F2]'
                  : 'border-[#383D43] bg-[#1B1E23] text-[#D4D5D0] hover:border-[#D4D5D0]'
              "
              @click="quoteStore.setReadiness(stage)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-xl font-bold uppercase">
                  {{ t(`quote.readinessStages.${stage}.title`) }}
                </span>
                <span
                  class="w-4 h-4 border flex items-center justify-center shrink-0"
                  :class="quoteStore.selection.readiness === stage ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C]' : 'border-[#777D84]'"
                >
                  <Check v-if="quoteStore.selection.readiness === stage" class="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
              <p
                v-if="quoteStore.selection.readiness === stage"
                class="mt-2 pt-2 border-t border-[#383D43] text-xs text-[#FF8A52] leading-relaxed"
              >
                {{ t(`quote.readinessStages.${stage}.guidance`) }}
              </p>
            </button>
          </div>
          <p v-if="getFieldError('readiness')" class="flex items-center gap-2 text-xs text-[#FF8A52] font-mono-tech">
            <AlertCircle class="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{{ getFieldError('readiness') }}</span>
          </p>
        </div>

        <!-- 5. LÉPÉS: DEMONSTRÁCIÓS DOKUMENTUMKEZELÉS -->
        <div v-else-if="quoteStore.currentStep === 5" class="space-y-6">
          <div
            class="p-6 border-2 border-dashed transition-colors text-center"
            :class="isDragging ? 'border-[#FF641E] bg-[#FF641E]/10' : 'border-[#383D43] bg-[#17191C]'"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
          >
            <UploadCloud class="w-8 h-8 text-[#FF641E] mx-auto mb-3" aria-hidden="true" />
            <p class="font-medium text-sm text-[#F5F5F2]">
              {{ t(live ? 'inquiryLive.dropzoneTitle' : 'quote.documents.dropzoneTitle') }}
            </p>
            <p class="mt-1.5 text-xs text-[#A2A8B0] max-w-lg mx-auto leading-relaxed">
              {{ t(live ? 'inquiryLive.dropzoneHint' : 'quote.documents.dropzoneHint') }}
            </p>
            <input
              ref="fileInputRef"
              type="file"
              multiple
              accept=".pdf,.dwg,.dxf,.ifc,.xlsx,.docx,.png,.jpg"
              class="sr-only"
              @change="handleFileInputChange"
            >
            <button
              type="button"
              class="mt-4 forge-btn-secondary-dark"
              @click="fileInputRef?.click()"
            >
              {{ t('quote.documents.browseButton') }}
            </button>
          </div>

          <p v-if="quoteStore.documentError" class="flex items-center gap-2 p-3 border border-[#FF641E] bg-[#FF641E]/10 text-xs text-[#FF8A52] font-mono-tech">
            <AlertCircle class="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{{ getLocalizedText(quoteStore.documentError, currentLocale) }}</span>
          </p>

          <!-- Beépített fiktív mintadokumentumok -->
          <div v-if="!live" class="p-4 border border-[#383D43] bg-[#1B1E23] space-y-3">
            <div>
              <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#F5F5F2]">
                {{ t('quote.documents.sampleTitle') }}
              </h3>
              <p class="text-xs text-[#A2A8B0] mt-0.5">{{ t('quote.documents.sampleSubtitle') }}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                v-for="sample in builtInSampleDocs"
                :key="sample.name"
                type="button"
                class="px-3 py-2 border border-[#383D43] bg-[#17191C] text-left flex items-center justify-between gap-2 hover:border-[#FF641E] transition-colors"
                @click="addBuiltInSample(sample)"
              >
                <div class="min-w-0">
                  <p class="font-mono-tech text-xs text-[#F5F5F2] truncate">{{ sample.name }}</p>
                  <p class="font-mono-tech text-[10px] text-[#A2A8B0]">
                    {{ formatFileSize(sample.sizeBytes, currentLocale) }}
                  </p>
                </div>
                <FilePlus2 class="w-4 h-4 text-[#FF641E] shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          <!-- Csatolt fájlok listája -->
          <div>
            <h3 class="font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-2">
              {{ t(live ? 'inquiryLive.attachedTitle' : 'quote.documents.attachedTitle') }} ({{ quoteStore.selection.documents.length }})
            </h3>
            <p v-if="quoteStore.selection.documents.length === 0" class="text-xs text-[#A2A8B0] italic">
              {{ t(live ? 'inquiryLive.emptyList' : 'quote.documents.emptyList') }}
            </p>
            <ul v-else class="space-y-2">
              <li
                v-for="doc in quoteStore.selection.documents"
                :key="doc.id"
                class="px-3.5 py-2.5 border border-[#383D43] bg-[#17191C] flex items-center justify-between gap-3"
              >
                <div class="min-w-0">
                  <p class="font-mono-tech text-xs text-[#F5F5F2] truncate">{{ doc.name }}</p>
                  <p class="font-mono-tech text-[10px] text-[#A2A8B0]">
                    {{ formatFileSize(doc.sizeBytes, currentLocale) }} · {{ doc.extension }}
                  </p>
                </div>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 px-2.5 py-1 border border-[#383D43] text-xs font-mono-tech text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#FF641E]"
                  @click="removeLocalFile(doc.id)"
                >
                  <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{{ t('quote.documents.removeFile') }}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- 6. LÉPÉS: KAPCSOLATTARTÁSI ADATOK -->
        <div v-else-if="quoteStore.currentStep === 6" class="space-y-5">
          <div class="flex flex-wrap gap-2">
            <button
              v-if="!live"
              type="button"
              class="forge-btn-secondary-dark !py-2 !px-3.5"
              @click="quoteStore.fillDemoContact(currentLocale)"
            >
              {{ t('quote.contact.fillDemo') }}
            </button>
            <button
              type="button"
              class="px-3.5 py-2 border border-[#383D43] font-mono-tech text-xs uppercase text-[#A2A8B0] hover:text-[#F5F5F2]"
              @click="quoteStore.clearContact()"
            >
              {{ t('quote.contact.clearFields') }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="quote-company" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t(live ? 'inquiryLive.companyName' : 'quote.contact.companyName') }} *
              </label>
              <input
                id="quote-company"
                v-model="quoteStore.selection.contact.companyName"
                type="text"
                :aria-invalid="!!getFieldError('companyName')"
                :aria-describedby="getFieldError('companyName') ? 'quote-error-company' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('companyName')"
              >
              <p v-if="getFieldError('companyName')" id="quote-error-company" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('companyName') }}
              </p>
            </div>

            <div>
              <label for="quote-contact-name" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.contact.contactName') }} *
              </label>
              <input
                id="quote-contact-name"
                v-model="quoteStore.selection.contact.contactName"
                type="text"
                :aria-invalid="!!getFieldError('contactName')"
                :aria-describedby="getFieldError('contactName') ? 'quote-error-contact-name' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('contactName')"
              >
              <p v-if="getFieldError('contactName')" id="quote-error-contact-name" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('contactName') }}
              </p>
            </div>

            <div>
              <label for="quote-role" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.contact.role') }} *
              </label>
              <input
                id="quote-role"
                v-model="quoteStore.selection.contact.role"
                type="text"
                :aria-invalid="!!getFieldError('role')"
                :aria-describedby="getFieldError('role') ? 'quote-error-role' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('role')"
              >
              <p v-if="getFieldError('role')" id="quote-error-role" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('role') }}
              </p>
            </div>

            <div>
              <label for="quote-email" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.contact.email') }} *
              </label>
              <input
                id="quote-email"
                v-model="quoteStore.selection.contact.email"
                type="email"
                :aria-invalid="!!getFieldError('email')"
                :aria-describedby="getFieldError('email') ? 'quote-error-email' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('email')"
              >
              <p v-if="getFieldError('email')" id="quote-error-email" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('email') }}
              </p>
            </div>

            <div class="sm:col-span-2">
              <label for="quote-phone" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.contact.phone') }} *
              </label>
              <input
                id="quote-phone"
                v-model="quoteStore.selection.contact.phone"
                type="tel"
                :aria-invalid="!!getFieldError('phone')"
                :aria-describedby="getFieldError('phone') ? 'quote-error-phone' : undefined"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm font-mono-tech focus:border-[#FF641E]"
                @input="quoteStore.clearFieldError('phone')"
              >
              <p v-if="getFieldError('phone')" id="quote-error-phone" role="alert" class="mt-1 text-xs text-[#FF8A52] font-mono-tech">
                {{ getFieldError('phone') }}
              </p>
            </div>

            <div class="sm:col-span-2">
              <label for="quote-notes" class="block font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] mb-1.5">
                {{ t('quote.contact.notes') }}
              </label>
              <textarea
                id="quote-notes"
                v-model="quoteStore.selection.contact.notes"
                rows="3"
                class="w-full px-3.5 py-2.5 bg-[#17191C] border border-[#383D43] text-[#F5F5F2] text-sm focus:border-[#FF641E]"
              />
            </div>
          </div>
        </div>

        <!-- 7. LÉPÉS: ÖSSZESÍTÉS -->
        <div v-else-if="quoteStore.currentStep === 7" class="space-y-4" :inert="submitting">
          <p class="text-sm text-[#D4D5D0] mb-4">{{ t(live ? 'inquiryLive.review' : 'quote.summary.title') }}</p>

          <div class="divide-y divide-[#383D43] border border-[#383D43] bg-[#17191C]">
            <div class="p-4 flex items-start justify-between gap-4">
              <div>
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t('quote.summary.projectType') }}</p>
                <p class="text-sm font-semibold text-[#F5F5F2] mt-0.5">
                  {{ quoteStore.selection.projectType ? t(`quote.projectTypes.${quoteStore.selection.projectType}.title`) : '-' }}
                </p>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(1)">
                {{ t('quote.editStep') }}
              </button>
            </div>

            <div class="p-4 flex items-start justify-between gap-4">
              <div>
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t('quote.summary.services') }}</p>
                <p class="text-sm text-[#F5F5F2] mt-0.5">
                  {{ quoteStore.selection.services.map((s) => t(`quote.servicesList.${s}`)).join(', ') }}
                </p>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(2)">
                {{ t('quote.editStep') }}
              </button>
            </div>

            <div class="p-4 flex items-start justify-between gap-4">
              <div class="space-y-1">
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t('quote.summary.specs') }} &amp; {{ t('quote.summary.timing') }}</p>
                <p class="text-sm text-[#F5F5F2]">
                  {{ quoteStore.selection.location }} ·
                  {{ quoteStore.selection.floorArea ? formatAreaSqm(quoteStore.selection.floorArea, currentLocale) : '-' }}
                  <span v-if="quoteStore.selection.siteArea">
                    ({{ formatAreaSqm(quoteStore.selection.siteArea, currentLocale) }})
                  </span>
                </p>
                <p class="font-mono-tech text-xs text-[#A2A8B0]">
                  {{ quoteStore.selection.plannedStart }} → {{ quoteStore.selection.targetCompletion }} ·
                  {{ t(`${live ? 'inquiryLive' : 'quote'}.budgetBands.${quoteStore.selection.budgetBand}`) }}
                </p>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(3)">
                {{ t('quote.editStep') }}
              </button>
            </div>

            <div class="p-4 flex items-start justify-between gap-4">
              <div>
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t('quote.summary.readiness') }}</p>
                <p class="text-sm text-[#F5F5F2] mt-0.5">
                  {{ quoteStore.selection.readiness ? t(`quote.readinessStages.${quoteStore.selection.readiness}.title`) : '-' }}
                </p>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(4)">
                {{ t('quote.editStep') }}
              </button>
            </div>

            <div class="p-4 flex items-start justify-between gap-4">
              <div>
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t(live ? 'inquiryLive.attachedTitle' : 'quote.summary.documents') }}</p>
                <p v-if="quoteStore.selection.documents.length === 0" class="text-sm text-[#A2A8B0] mt-0.5">
                  {{ t(live ? 'inquiryLive.emptyList' : 'quote.summary.noneAttached') }}
                </p>
                <ul v-else class="mt-1 space-y-0.5 font-mono-tech text-xs text-[#F5F5F2]">
                  <li v-for="doc in quoteStore.selection.documents" :key="doc.id">{{ doc.name }}</li>
                </ul>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(5)">
                {{ t('quote.editStep') }}
              </button>
            </div>

            <div class="p-4 flex items-start justify-between gap-4">
              <div>
                <p class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">{{ t('quote.summary.contact') }}</p>
                <p class="text-sm text-[#F5F5F2] mt-0.5">
                  {{ quoteStore.selection.contact.companyName }} — {{ quoteStore.selection.contact.contactName }} ({{ quoteStore.selection.contact.role }})
                </p>
                <p class="font-mono-tech text-xs text-[#A2A8B0]">
                  {{ quoteStore.selection.contact.email }} · {{ quoteStore.selection.contact.phone }}
                </p>
              </div>
              <button type="button" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline" @click="handleJumpToStep(6)">
                {{ t('quote.editStep') }}
              </button>
            </div>
          </div>
          <label v-if="live" class="flex items-start gap-3 p-4 border border-[#383D43] text-sm text-[#D4D5D0]">
            <input v-model="acknowledged" type="checkbox" class="mt-1 accent-[#FF641E]">
            <span>{{ t('privacy.acknowledge') }}</span>
          </label>
          <NuxtLink v-if="live" :to="localePath('/privacy')" target="_blank" rel="noopener noreferrer" class="inline-block text-[#FF8A52] underline text-sm">{{ t('privacy.link') }}</NuxtLink>
          <p class="p-3.5 border border-[#383D43] bg-[#17191C] text-xs text-[#A2A8B0] leading-relaxed">
            {{ t(live ? 'inquiryLive.nonBindingNote' : 'quote.nonBindingNote') }}
          </p>
        </div>

        <!-- 8. LÉPÉS: DEMONSTRÁCIÓS VISSZAIGAZOLÁS -->
        <div v-else class="space-y-6 py-4">
          <div class="p-6 border border-[#FF641E] bg-[#17191C] space-y-4">
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-[#FF641E] text-[#17191C] font-mono-tech text-xs font-semibold uppercase">
              <CheckCircle2 class="w-4 h-4" aria-hidden="true" />
              <span>{{ t(live ? 'inquiryLive.received' : 'quote.confirmation.badge') }}</span>
            </div>
            <p class="text-lg sm:text-xl font-medium text-[#F5F5F2] leading-relaxed">
              {{ live ? t('inquiryLive.confirmation', { reference: quoteStore.confirmationReference }) : t('quote.confirmation.message') }}
            </p>
            <p class="text-sm text-[#A2A8B0]">
              {{ t(live ? 'inquiryLive.confirmationHint' : 'quote.confirmation.submessage') }}
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <button type="button" class="forge-btn-primary" @click="restartQuote">
              {{ t(live ? 'inquiryLive.restart' : 'quote.confirmation.restart') }}
            </button>
            <NuxtLink :to="localePath('/')" class="forge-btn-secondary-dark">
              {{ t('quote.confirmation.backHome') }}
            </NuxtLink>
          </div>
        </div>

        <!-- Alsó lépésváltó gombok (1–7. lépés) -->
        <div v-if="submitError" role="alert" class="mt-5 border border-[#FF641E] bg-[#17191C] p-3.5 text-sm text-[#FF8A52] space-y-2">
          <p>{{ t(submitError) }}</p>
          <button
            v-if="quoteStore.currentStep === 7"
            type="button"
            class="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase text-[#F5F5F2] underline"
            :disabled="submitting"
            @click="handleNext"
          >
            <RefreshCw class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('inquiryLive.retry') }}</span>
          </button>
        </div>
        <div
          v-if="quoteStore.currentStep <= 7"
          class="mt-8 pt-6 border-t border-[#383D43] flex flex-wrap items-center justify-between gap-3"
        >
          <button
            v-if="quoteStore.currentStep > 1"
            type="button"
            class="forge-btn-secondary-dark disabled:opacity-50"
            :disabled="submitting"
            @click="handleBack"
          >
            <ArrowLeft class="w-4 h-4" aria-hidden="true" />
            <span>{{ t('quote.prevStep') }}</span>
          </button>
          <span v-else />

          <button type="button" class="forge-btn-primary disabled:opacity-50" :disabled="submitting" @click="handleNext">
            <span>
              {{ submitting ? t('inquiryLive.sending') : quoteStore.currentStep === 7 ? t(live ? 'inquiryLive.submit' : 'quote.submitDemo') : t('quote.nextStep') }}
            </span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- Jobb oldali élő előkészítési összesítő modul -->
      <div class="lg:col-span-5 lg:sticky lg:top-28">
        <QuoteReadinessSummaryPanel
          :selection="quoteStore.selection"
          :assessment="quoteStore.readinessAssessment"
        />
      </div>
    </div>
  </div>
</template>
