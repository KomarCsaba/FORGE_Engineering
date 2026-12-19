/**
 * Nem érzékeny ajánlatkérési haladásmentés sessionStorage-ban.
 * Soha nem tárol kapcsolattartási (PII) adatokat vagy feltöltött dokumentumokat,
 * és a böngészőfül bezárásakor automatikusan törlődik.
 */

import type {
  QuoteBudgetBand,
  QuoteCurrentStatus,
  QuoteProjectType,
  QuoteReadinessStage,
  QuoteSelection,
  QuoteServiceOption,
} from '~/types/quote'
import { isValidCalendarYearMonthOrDate } from './quoteValidation'

export const QUOTE_SCOPING_DRAFT_KEY = 'forge_quote_scoping_draft_v1'

export interface SavedQuoteScopingDraft {
  currentStep: number
  highestUnlockedStep: number
  scoping: {
    projectType: QuoteProjectType | ''
    services: QuoteServiceOption[]
    location: string
    floorArea: number | null
    siteArea: number | null
    currentStatus: QuoteCurrentStatus | ''
    plannedStart: string
    targetCompletion: string
    budgetBand: QuoteBudgetBand
    readiness: QuoteReadinessStage | ''
  }
}

const VALID_PROJECT_TYPES = new Set<QuoteProjectType | ''>([
  '',
  'industrial_facility',
  'logistics_hub',
  'commercial_property',
  'office_building',
  'residential_development',
  'renovation',
  'engineering_design',
  'other',
])

const VALID_SERVICES = new Set<QuoteServiceOption>([
  'design',
  'general_contracting',
  'structural_works',
  'project_management',
  'technical_coordination',
  'building_modernization',
  'cost_planning',
])

const VALID_STATUSES = new Set<QuoteCurrentStatus | ''>([
  '',
  'site_selected',
  'land_acquisition',
  'existing_building',
  'concept_phase',
  'tender_preparation',
])

const VALID_BUDGETS = new Set<QuoteBudgetBand>(['tier_1', 'tier_2', 'tier_3', 'tier_4', 'undecided'])

const VALID_READINESS = new Set<QuoteReadinessStage | ''>([
  '',
  'initial_idea',
  'concept_ready',
  'design_in_progress',
  'execution_plans_ready',
  'contractor_selection',
])

/**
 * Kizárólag a nem érzékeny műszaki keretadatokat emeli ki;
 * a személyes elérhetőségek (contact) és dokumentumok (documents) tudatosan kimaradnak.
 */
export function extractNonSensitiveQuoteDraft(
  currentStep: number,
  highestUnlockedStep: number,
  selection: QuoteSelection,
): SavedQuoteScopingDraft {
  // Legfeljebb az 5. lépésig állítjuk vissza a lépést, hogy a felhasználó ne ugorjon üres kapcsolat/fájl adatokkal a végére
  const safeCurrentStep = Math.max(1, Math.min(Math.trunc(currentStep) || 1, 5))
  const safeHighest = Math.max(safeCurrentStep, Math.min(Math.trunc(highestUnlockedStep) || 1, 6))

  return {
    currentStep: safeCurrentStep,
    highestUnlockedStep: safeHighest,
    scoping: {
      projectType: selection.projectType,
      services: [...selection.services],
      location: selection.location,
      floorArea: selection.floorArea,
      siteArea: selection.siteArea,
      currentStatus: selection.currentStatus,
      plannedStart: selection.plannedStart,
      targetCompletion: selection.targetCompletion,
      budgetBand: selection.budgetBand,
      readiness: selection.readiness,
    },
  }
}

export function isMeaningfulQuoteDraft(draft: SavedQuoteScopingDraft): boolean {
  const s = draft.scoping
  return Boolean(
    s.projectType !== '' ||
    s.services.length > 0 ||
    s.location.trim().length > 0 ||
    s.floorArea !== null ||
    s.readiness !== '' ||
    draft.currentStep > 1,
  )
}

export function parseSavedQuoteDraft(raw: string | null): SavedQuoteScopingDraft | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return null

    const scopingRaw = parsed.scoping as Record<string, unknown> | undefined
    if (!scopingRaw || typeof scopingRaw !== 'object') return null

    const projectType = VALID_PROJECT_TYPES.has(scopingRaw.projectType as QuoteProjectType | '')
      ? (scopingRaw.projectType as QuoteProjectType | '')
      : ''

    const services = Array.isArray(scopingRaw.services)
      ? scopingRaw.services.filter((item): item is QuoteServiceOption => VALID_SERVICES.has(item as QuoteServiceOption))
      : []

    const location = typeof scopingRaw.location === 'string' ? scopingRaw.location.slice(0, 120) : ''

    const floorArea =
      typeof scopingRaw.floorArea === 'number' && Number.isFinite(scopingRaw.floorArea) && scopingRaw.floorArea >= 0
        ? scopingRaw.floorArea
        : null

    const siteArea =
      typeof scopingRaw.siteArea === 'number' && Number.isFinite(scopingRaw.siteArea) && scopingRaw.siteArea >= 0
        ? scopingRaw.siteArea
        : null

    const currentStatus = VALID_STATUSES.has(scopingRaw.currentStatus as QuoteCurrentStatus | '')
      ? (scopingRaw.currentStatus as QuoteCurrentStatus | '')
      : ''

    const plannedStart =
      typeof scopingRaw.plannedStart === 'string' && isValidCalendarYearMonthOrDate(scopingRaw.plannedStart)
        ? scopingRaw.plannedStart.trim()
        : ''

    const targetCompletion =
      typeof scopingRaw.targetCompletion === 'string' && isValidCalendarYearMonthOrDate(scopingRaw.targetCompletion)
        ? scopingRaw.targetCompletion.trim()
        : ''

    const budgetBand = VALID_BUDGETS.has(scopingRaw.budgetBand as QuoteBudgetBand)
      ? (scopingRaw.budgetBand as QuoteBudgetBand)
      : 'undecided'

    const readiness = VALID_READINESS.has(scopingRaw.readiness as QuoteReadinessStage | '')
      ? (scopingRaw.readiness as QuoteReadinessStage | '')
      : ''

    const rawStep = typeof parsed.currentStep === 'number' ? parsed.currentStep : 1
    const rawHighest = typeof parsed.highestUnlockedStep === 'number' ? parsed.highestUnlockedStep : 1

    const draft = extractNonSensitiveQuoteDraft(rawStep, rawHighest, {
      projectType,
      services,
      location,
      floorArea,
      siteArea,
      currentStatus,
      plannedStart,
      targetCompletion,
      budgetBand,
      readiness,
      documents: [],
      contact: {
        companyName: '',
        contactName: '',
        role: '',
        email: '',
        phone: '',
        notes: '',
      },
    })

    return isMeaningfulQuoteDraft(draft) ? draft : null
  } catch {
    return null
  }
}

export function saveQuoteScopingDraft(
  currentStep: number,
  highestUnlockedStep: number,
  selection: QuoteSelection,
): void {
  if (typeof window === 'undefined') return
  try {
    const draft = extractNonSensitiveQuoteDraft(currentStep, highestUnlockedStep, selection)
    if (!isMeaningfulQuoteDraft(draft)) {
      window.sessionStorage.removeItem(QUOTE_SCOPING_DRAFT_KEY)
      return
    }
    window.sessionStorage.setItem(QUOTE_SCOPING_DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // Privát böngészés vagy tárolási korlát esetén némán figyelmen kívül hagyjuk.
  }
}

export function loadQuoteScopingDraft(): SavedQuoteScopingDraft | null {
  if (typeof window === 'undefined') return null
  try {
    return parseSavedQuoteDraft(window.sessionStorage.getItem(QUOTE_SCOPING_DRAFT_KEY))
  } catch {
    return null
  }
}

export function clearQuoteScopingDraft(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(QUOTE_SCOPING_DRAFT_KEY)
  } catch {
    // No-op
  }
}
