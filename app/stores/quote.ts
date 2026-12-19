/**
 * A 8 lépéses B2B ajánlatkérési demonstráció központi Pinia állapota.
 * Az adatok kizárólag a memóriában élnek, és lezáráskor maradéktalanul törlődnek.
 */

import { defineStore } from 'pinia'
import type { LocaleCode, LocalizedText } from '~/types/domain'
import type {
  QuoteBudgetBand,
  QuoteCurrentStatus,
  QuoteDocumentItem,
  QuoteProjectType,
  QuoteReadinessStage,
  QuoteSelection,
  QuoteServiceOption,
} from '~/types/quote'
import {
  clearQuoteScopingDraft,
  loadQuoteScopingDraft,
  saveQuoteScopingDraft,
} from '~/utils/quoteDraftStorage'
import {
  applyProjectTypeDependencies,
  createDemoContactPreset,
  createInitialQuoteSelection,
  mapServiceSlugOrIdToQuoteOption,
  validateDemoFileMetadata,
  validateQuoteStep,
  validateQuoteStepsRange,
} from '~/utils/quoteValidation'
import { buildReadinessAssessment } from '~/utils/readinessAssessment'

export const useQuoteStore = defineStore('forge-quote', () => {
  const currentStep = ref<number>(1)
  const highestUnlockedStep = ref<number>(1)
  const selection = ref<QuoteSelection>(createInitialQuoteSelection())
  const stepErrors = ref<Record<string, LocalizedText>>({})
  const documentError = ref<LocalizedText | null>(null)
  const isCompleted = ref<boolean>(false)
  const confirmationReference = ref('')
  const draftRestored = ref<boolean>(false)

  const readinessAssessment = computed(() => buildReadinessAssessment(selection.value))

  function applyPreselectedServiceFromQuery(serviceParam: unknown) {
    const mapped = mapServiceSlugOrIdToQuoteOption(serviceParam)
    if (mapped && !selection.value.services.includes(mapped)) {
      selection.value.services = [...selection.value.services, mapped]
    }
  }

  function setProjectType(projectType: QuoteProjectType) {
    selection.value = applyProjectTypeDependencies(selection.value, projectType)
    clearFieldError('projectType')
  }

  function toggleService(service: QuoteServiceOption) {
    const exists = selection.value.services.includes(service)
    if (exists) {
      selection.value.services = selection.value.services.filter((s) => s !== service)
    } else {
      selection.value.services = [...selection.value.services, service]
    }
    clearFieldError('services')
  }

  function setCurrentStatus(status: QuoteCurrentStatus) {
    selection.value.currentStatus = status
    clearFieldError('currentStatus')
  }

  function setBudgetBand(band: QuoteBudgetBand) {
    selection.value.budgetBand = band
    clearFieldError('budgetBand')
  }

  function setReadiness(stage: QuoteReadinessStage) {
    selection.value.readiness = stage
    clearFieldError('readiness')
  }

  function addDocument(candidate: { name: string; sizeBytes: number; mimeType: string; category: 'sample' | 'local_demo' }) {
    const check = validateDemoFileMetadata(
      { name: candidate.name, sizeBytes: candidate.sizeBytes },
      selection.value.documents,
    )
    if (!check.valid) {
      documentError.value = check.error ?? null
      return false
    }

    const dotIdx = candidate.name.lastIndexOf('.')
    const ext = dotIdx >= 0 ? candidate.name.slice(dotIdx).toLowerCase() : ''
    const item: QuoteDocumentItem = {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: candidate.name.trim(),
      sizeBytes: candidate.sizeBytes,
      extension: ext,
      mimeType: candidate.mimeType || 'application/octet-stream',
      category: candidate.category,
      addedAt: new Date().toISOString(),
    }

    selection.value.documents = [...selection.value.documents, item]
    documentError.value = null
    return true
  }

  function removeDocument(documentId: string) {
    selection.value.documents = selection.value.documents.filter((doc) => doc.id !== documentId)
    documentError.value = null
  }

  function fillDemoContact(locale: LocaleCode) {
    selection.value.contact = createDemoContactPreset(locale)
    stepErrors.value = {}
  }

  function clearContact() {
    selection.value.contact = {
      companyName: '',
      contactName: '',
      role: '',
      email: '',
      phone: '',
      notes: '',
    }
  }

  function clearFieldError(field: string) {
    if (stepErrors.value[field]) {
      const { [field]: _removed, ...rest } = stepErrors.value
      stepErrors.value = rest
    }
  }

  function validateAndAdvance(): boolean {
    if (currentStep.value < 7) {
      const result = validateQuoteStep(currentStep.value, selection.value)
      if (!result.valid) {
        stepErrors.value = result.errors
        return false
      }
      stepErrors.value = {}
      currentStep.value += 1
      if (currentStep.value > highestUnlockedStep.value) {
        highestUnlockedStep.value = currentStep.value
      }
      return true
    }

    if (currentStep.value === 7) {
      // Véglegesítés előtt minden korábbi lépést (1–6) újra validálunk,
      // hogy visszalépés után se maradhasson érvénytelen adat.
      const fullCheck = validateQuoteStepsRange(selection.value, 1, 6)
      if (!fullCheck.valid && fullCheck.firstInvalidStep !== null) {
        currentStep.value = fullCheck.firstInvalidStep
        stepErrors.value = fullCheck.errors
        return false
      }

      // A 8. lépésben véglegesítjük a demonstrációt, majd azonnal töröljük a megadott adatokat
      isCompleted.value = true
      currentStep.value = 8
      highestUnlockedStep.value = 8
      selection.value = createInitialQuoteSelection()
      stepErrors.value = {}
      documentError.value = null
      draftRestored.value = false
      clearQuoteScopingDraft()
      return true
    }

    return false
  }

  function restoreScopingDraft(): boolean {
    if (isCompleted.value) return false
    if (
      currentStep.value > 1 ||
      selection.value.projectType !== '' ||
      selection.value.location !== '' ||
      selection.value.floorArea !== null
    ) {
      return false
    }

    const saved = loadQuoteScopingDraft()
    if (!saved) return false

    const base = createInitialQuoteSelection()
    selection.value = {
      ...base,
      ...saved.scoping,
      // Megtartjuk az URL-ből előre kiválasztott szolgáltatást is, ha már bekerült
      services: Array.from(new Set([...saved.scoping.services, ...selection.value.services])),
    }
    currentStep.value = saved.currentStep
    highestUnlockedStep.value = saved.highestUnlockedStep
    draftRestored.value = true
    return true
  }

  function persistScopingDraft() {
    if (isCompleted.value) return
    saveQuoteScopingDraft(currentStep.value, highestUnlockedStep.value, selection.value)
  }

  function goToStep(step: number) {
    if (isCompleted.value && step < 8) {
      return
    }
    if (step < 1 || step > highestUnlockedStep.value || step > 7) {
      return
    }

    // Visszalépés mindig engedélyezett, előreugráskor viszont ellenőrizzük a köztes lépéseket
    if (step > currentStep.value) {
      const check = validateQuoteStepsRange(selection.value, currentStep.value, step - 1)
      if (!check.valid && check.firstInvalidStep !== null) {
        currentStep.value = check.firstInvalidStep
        stepErrors.value = check.errors
        return
      }
    }

    stepErrors.value = {}
    currentStep.value = step
  }

  function goBack() {
    if (currentStep.value > 1 && currentStep.value <= 7) {
      stepErrors.value = {}
      currentStep.value -= 1
    }
  }

  function resetQuoteDemo() {
    currentStep.value = 1
    highestUnlockedStep.value = 1
    selection.value = createInitialQuoteSelection()
    stepErrors.value = {}
    documentError.value = null
    isCompleted.value = false
    confirmationReference.value = ''
    draftRestored.value = false
    clearQuoteScopingDraft()
  }

  return {
    currentStep,
    highestUnlockedStep,
    selection,
    stepErrors,
    documentError,
    isCompleted,
    confirmationReference,
    draftRestored,
    readinessAssessment,
    applyPreselectedServiceFromQuery,
    setProjectType,
    toggleService,
    setCurrentStatus,
    setBudgetBand,
    setReadiness,
    addDocument,
    removeDocument,
    fillDemoContact,
    clearContact,
    clearFieldError,
    validateAndAdvance,
    restoreScopingDraft,
    persistScopingDraft,
    goToStep,
    goBack,
    resetQuoteDemo,
  }
})
