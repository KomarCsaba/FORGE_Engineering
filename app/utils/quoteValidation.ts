/**
 * A 8 lépéses ajánlatkérési varázsló Zod-alapú és üzleti szabályokkal kiegészített validációja.
 * Minden hibaüzenet lokalizációs kulccsal vagy kétnyelvű szöveggel tér vissza.
 */

import { z } from 'zod'
import { SITE_CONFIG } from '~/config/site'
import type { LocaleCode, LocalizedText } from '~/types/domain'
import type {
  QuoteBudgetBand,
  QuoteContactInfo,
  QuoteDocumentItem,
  QuoteProjectType,
  QuoteReadinessStage,
  QuoteSelection,
  QuoteServiceOption,
} from '~/types/quote'

export interface FieldValidationResult {
  valid: boolean
  errors: Record<string, LocalizedText>
}

export interface FileValidationResult {
  valid: boolean
  error?: LocalizedText
}

export function createInitialQuoteSelection(preselectedService?: QuoteServiceOption): QuoteSelection {
  return {
    projectType: '',
    services: preselectedService ? [preselectedService] : [],
    location: '',
    floorArea: null,
    siteArea: null,
    currentStatus: '',
    plannedStart: '',
    targetCompletion: '',
    budgetBand: 'undecided',
    readiness: '',
    documents: [],
    contact: {
      companyName: '',
      contactName: '',
      role: '',
      email: '',
      phone: '',
      notes: '',
    },
  }
}

/**
 * URL-paraméterből kapott szolgáltatásazonosító biztonságos leképezése az ajánlatkérő szolgáltatási opcióira.
 */
export function mapServiceSlugOrIdToQuoteOption(value: unknown): QuoteServiceOption | undefined {
  if (typeof value !== 'string') return undefined
  const normalized = value.trim().toLowerCase()
  const mapping: Record<string, QuoteServiceOption> = {
    'general-contracting': 'general_contracting',
    'general_contracting': 'general_contracting',
    'srv-general-contracting': 'general_contracting',
    'industrial-halls': 'general_contracting',
    'srv-industrial-halls': 'general_contracting',
    'structural-engineering': 'structural_works',
    'structural_works': 'structural_works',
    'srv-structural-works': 'structural_works',
    'engineering-design': 'design',
    'design': 'design',
    'srv-engineering-design': 'design',
    'project-management': 'project_management',
    'project_management': 'project_management',
    'srv-project-management': 'project_management',
    'building-renovation': 'building_modernization',
    'building_modernization': 'building_modernization',
    'srv-building-renovation': 'building_modernization',
    'mep-coordination': 'technical_coordination',
    'technical_coordination': 'technical_coordination',
    'srv-mep-coordination': 'technical_coordination',
    'cost-planning': 'cost_planning',
    'cost_planning': 'cost_planning',
    'srv-cost-planning': 'cost_planning',
  }
  return mapping[normalized]
}

/**
 * Függő mezők kezelése projekttípus váltásakor:
 * bizonyos projekttípusok esetén finoman igazítja a javasolt vagy inkompatibilis állapotot.
 */
export function applyProjectTypeDependencies(
  current: QuoteSelection,
  nextType: QuoteProjectType,
): QuoteSelection {
  const updated: QuoteSelection = {
    ...current,
    projectType: nextType,
  }

  // Felújítási projektnél az aktuális állapot alapértelmezettként meglévő épületre állítható, ha még üres
  if (nextType === 'renovation' && !updated.currentStatus) {
    updated.currentStatus = 'existing_building'
  }
  if (nextType === 'renovation' && !updated.services.includes('building_modernization')) {
    updated.services = [...updated.services, 'building_modernization']
  }

  // Mérnöki tervezés projekttípusnál a tervezési szolgáltatás automatikusan kijelölődik, ha még nincs választás
  if (nextType === 'engineering_design' && updated.services.length === 0) {
    updated.services = ['design', 'technical_coordination']
  }

  return updated
}

export function validateStep1ProjectType(selection: QuoteSelection): FieldValidationResult {
  if (!selection.projectType) {
    return {
      valid: false,
      errors: {
        projectType: {
          hu: 'Kérjük, válasszon egy projekttípust a továbblépéshez.',
          en: 'Please select a project type to continue.',
        },
      },
    }
  }
  return { valid: true, errors: {} }
}

export function validateStep2Services(selection: QuoteSelection): FieldValidationResult {
  if (selection.services.length === 0) {
    return {
      valid: false,
      errors: {
        services: {
          hu: 'Válasszon ki legalább egy igényelt mérnöki vagy kivitelezési szolgáltatást.',
          en: 'Select at least one engineering or construction service.',
        },
      },
    }
  }
  return { valid: true, errors: {} }
}

/**
 * Szigorú naptári dátum-ellenőrzés (ÉÉÉÉ-HH vagy ÉÉÉÉ-HH-NN).
 * Elutasítja a hibás hónapokat (pl. 2027-99, 2027-00) és a nem létező napokat (pl. 2026-02-30).
 */
export function isValidCalendarYearMonthOrDate(raw: string): boolean {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(raw.trim())
  if (!match) return false

  const year = Number.parseInt(match[1]!, 10)
  const month = Number.parseInt(match[2]!, 10)
  const day = match[3] ? Number.parseInt(match[3], 10) : 1

  if (year < 2020 || year > 2050) return false
  if (month < 1 || month > 12) return false
  if (day < 1 || day > 31) return false

  const utcDate = new Date(Date.UTC(year, month - 1, day))
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  )
}

/**
 * Ellenőrzi a kezdő és befejezési dátum (YYYY-MM vagy YYYY-MM-DD) érvényességét és sorrendjét.
 */
export function validateQuoteDateRange(
  plannedStart: string,
  targetCompletion: string,
): FieldValidationResult {
  const errors: Record<string, LocalizedText> = {}

  if (!plannedStart || !isValidCalendarYearMonthOrDate(plannedStart)) {
    errors.plannedStart = {
      hu: 'Adjon meg érvényes naptári kezdési időpontot (ÉÉÉÉ-HH, hónap 01–12).',
      en: 'Enter a valid calendar start month (YYYY-MM, month 01–12).',
    }
  }
  if (!targetCompletion || !isValidCalendarYearMonthOrDate(targetCompletion)) {
    errors.targetCompletion = {
      hu: 'Adjon meg érvényes naptári befejezési időszakot (ÉÉÉÉ-HH, hónap 01–12).',
      en: 'Enter a valid calendar completion month (YYYY-MM, month 01–12).',
    }
  }

  if (!errors.plannedStart && !errors.targetCompletion) {
    const startTrimmed = plannedStart.trim()
    const endTrimmed = targetCompletion.trim()

    let isInvalidOrder: boolean
    if (startTrimmed.length === 10 && endTrimmed.length === 10) {
      // Mindkét mező teljes (YYYY-MM-DD) dátum: pontos napi összehasonlítás
      isInvalidOrder = endTrimmed <= startTrimmed
    } else if (startTrimmed.length === 7 && endTrimmed.length === 10) {
      // Kezdő hónap (YYYY-MM) azonos a célzott hónappal akkor érvényes, ha a céldátum > az adott hónap 1. napja
      isInvalidOrder = endTrimmed <= `${startTrimmed}-01`
    } else {
      // Hónapszintű befejezés esetén a célzott hónapnak szigorúan a kezdő hónap után kell lennie
      isInvalidOrder = endTrimmed.slice(0, 7) <= startTrimmed.slice(0, 7)
    }

    if (isInvalidOrder) {
      errors.targetCompletion = {
        hu: 'A célzott befejezési időpontnak a tervezett kezdés után kell lennie.',
        en: 'Target completion must be strictly after the planned start date.',
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateStep3ProjectDetails(selection: QuoteSelection): FieldValidationResult {
  const errors: Record<string, LocalizedText> = {}

  if (!selection.location || selection.location.trim().length < 2) {
    errors.location = {
      hu: 'Adja meg a projekt tervezett helyszínét vagy régióját (min. 2 karakter).',
      en: 'Enter the planned project location or region (min. 2 characters).',
    }
  }

  if (selection.floorArea === null || !Number.isFinite(selection.floorArea) || selection.floorArea < 100) {
    errors.floorArea = {
      hu: 'A tervezett alapterület legalább 100 m² legyen.',
      en: 'Planned floor area must be at least 100 m².',
    }
  } else if (selection.floorArea > 500000) {
    errors.floorArea = {
      hu: 'A demonstrációs értékhatár legfeljebb 500 000 m².',
      en: 'Demonstration limit is up to 500,000 m².',
    }
  }

  if (selection.siteArea !== null) {
    if (!Number.isFinite(selection.siteArea) || selection.siteArea < 100) {
      errors.siteArea = {
        hu: 'Ha megadja a telekterületet, az legalább 100 m² legyen.',
        en: 'If provided, site area must be at least 100 m².',
      }
    } else if (
      selection.floorArea !== null &&
      selection.projectType !== 'office_building' &&
      selection.projectType !== 'residential_development' &&
      selection.projectType !== 'commercial_property' &&
      selection.siteArea < selection.floorArea * 0.4
    ) {
      // Többszintes épületeknél a telekterület lehet kisebb a bruttó szintterületnél,
      // de irreálisan kicsi telek esetén figyelmeztetést adunk.
      errors.siteArea = {
        hu: 'A megadott telekterület aránytalanul kicsi a bruttó alapterülethez képest.',
        en: 'Site area appears disproportionately small compared to the gross floor area.',
      }
    }
  }

  if (!selection.currentStatus) {
    errors.currentStatus = {
      hu: 'Válassza ki a projekt aktuális státuszát.',
      en: 'Select the current project status.',
    }
  }

  const dateValidation = validateQuoteDateRange(selection.plannedStart, selection.targetCompletion)
  Object.assign(errors, dateValidation.errors)

  const validBudgetBands: QuoteBudgetBand[] = ['tier_1', 'tier_2', 'tier_3', 'tier_4', 'undecided']
  if (!validBudgetBands.includes(selection.budgetBand)) {
    errors.budgetBand = {
      hu: 'Érvénytelen költségkeret-kategória.',
      en: 'Invalid budget category.',
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateStep4Readiness(selection: QuoteSelection): FieldValidationResult {
  const validStages: QuoteReadinessStage[] = [
    'initial_idea',
    'concept_ready',
    'design_in_progress',
    'execution_plans_ready',
    'contractor_selection',
  ]
  if (!selection.readiness || !validStages.includes(selection.readiness)) {
    return {
      valid: false,
      errors: {
        readiness: {
          hu: 'Válassza ki a projekt előkészítettségi szintjét.',
          en: 'Select the project readiness level.',
        },
      },
    }
  }
  return { valid: true, errors: {} }
}

/**
 * Demonstrációs fájlmetaadatok ellenőrzése (fájltípus, méretkorlát, darabszám, duplikáció).
 * Valódi szerveroldali fájlfeltöltés nem történik.
 */
export function validateDemoFileMetadata(
  candidate: { name: string; sizeBytes: number },
  existingDocuments: QuoteDocumentItem[],
): FileValidationResult {
  if (existingDocuments.length >= SITE_CONFIG.maxUploadFileCount) {
    return {
      valid: false,
      error: {
        hu: `Legfeljebb ${SITE_CONFIG.maxUploadFileCount} demonstrációs dokumentum csatolható.`,
        en: `You can attach up to ${SITE_CONFIG.maxUploadFileCount} demonstration documents.`,
      },
    }
  }

  const trimmedName = candidate.name.trim()
  const dotIndex = trimmedName.lastIndexOf('.')
  const ext = dotIndex >= 0 ? trimmedName.slice(dotIndex).toLowerCase() : ''

  if (!ext || !(SITE_CONFIG.allowedUploadExtensions as readonly string[]).includes(ext)) {
    return {
      valid: false,
      error: {
        hu: `Nem támogatott fájltípus (${ext || 'ismeretlen'}). Engedélyezett: ${SITE_CONFIG.allowedUploadExtensions.join(', ')}`,
        en: `Unsupported file type (${ext || 'unknown'}). Allowed: ${SITE_CONFIG.allowedUploadExtensions.join(', ')}`,
      },
    }
  }

  if (candidate.sizeBytes <= 0) {
    return {
      valid: false,
      error: {
        hu: 'A kiválasztott fájl üres (0 bájt).',
        en: 'The selected file is empty (0 bytes).',
      },
    }
  }

  if (candidate.sizeBytes > SITE_CONFIG.maxUploadFileSizeBytes) {
    return {
      valid: false,
      error: {
        hu: 'A fájl mérete meghaladja a 10 MB-os demonstrációs határt.',
        en: 'File size exceeds the 10 MB demonstration limit.',
      },
    }
  }

  const duplicate = existingDocuments.some(
    (doc) => doc.name.toLowerCase() === trimmedName.toLowerCase(),
  )
  if (duplicate) {
    return {
      valid: false,
      error: {
        hu: 'Ez a fájlnév már szerepel a csatolt listában.',
        en: 'A file with this name is already attached.',
      },
    }
  }

  return { valid: true }
}

const contactSchema = z.object({
  companyName: z.string().trim().min(2),
  contactName: z.string().trim().min(2),
  role: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z
    .string()
    .trim()
    .min(6)
    .regex(/^[+\d\s()-]{6,24}$/),
  notes: z.string().trim().max(1500),
})

export function validateStep6Contact(contact: QuoteContactInfo): FieldValidationResult {
  const parsed = contactSchema.safeParse(contact)
  if (parsed.success) {
    return { valid: true, errors: {} }
  }

  const errors: Record<string, LocalizedText> = {}
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? '')
    if (field === 'companyName') {
      errors.companyName = {
        hu: 'Adjon meg egy fiktív vagy demonstrációs cégnevet (min. 2 karakter).',
        en: 'Enter a fictional or demonstration company name (min. 2 characters).',
      }
    } else if (field === 'contactName') {
      errors.contactName = {
        hu: 'Adja meg a kapcsolattartó nevét (min. 2 karakter).',
        en: 'Enter a contact name (min. 2 characters).',
      }
    } else if (field === 'role') {
      errors.role = {
        hu: 'Adja meg a beosztást vagy szerepkört.',
        en: 'Enter a role or job title.',
      }
    } else if (field === 'email') {
      errors.email = {
        hu: 'Érvényes formátumú e-mail-címet adjon meg.',
        en: 'Enter a valid email address format.',
      }
    } else if (field === 'phone') {
      errors.phone = {
        hu: 'Érvényes telefonszám-formátumot adjon meg (pl. +36 1 000 0000).',
        en: 'Enter a valid phone number format (e.g. +36 1 000 0000).',
      }
    } else if (field === 'notes') {
      errors.notes = {
        hu: 'A megjegyzés legfeljebb 1500 karakter lehet.',
        en: 'Notes cannot exceed 1500 characters.',
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateQuoteStep(step: number, selection: QuoteSelection): FieldValidationResult {
  switch (step) {
    case 1:
      return validateStep1ProjectType(selection)
    case 2:
      return validateStep2Services(selection)
    case 3:
      return validateStep3ProjectDetails(selection)
    case 4:
      return validateStep4Readiness(selection)
    case 5:
      // Az 5. lépés (demonstrációs fájlcsatolás) opcionális, de ellenőrizzük az elemek integritását
      if (selection.documents.length > SITE_CONFIG.maxUploadFileCount) {
        return {
          valid: false,
          errors: {
            documents: {
              hu: `Legfeljebb ${SITE_CONFIG.maxUploadFileCount} demonstrációs dokumentum csatolható.`,
              en: `Up to ${SITE_CONFIG.maxUploadFileCount} demonstration documents are allowed.`,
            },
          },
        }
      }
      return { valid: true, errors: {} }
    case 6:
      return validateStep6Contact(selection.contact)
    default:
      return { valid: true, errors: {} }
  }
}

/**
 * Szekvenciálisan ellenőrzi az 1..maxStep lépések érvényességét.
 * Visszaadja az első hibás lépés sorszámát, hogy visszalépés után se lehessen érvénytelen adatot átugrani.
 */
export function validateQuoteStepsRange(
  selection: QuoteSelection,
  fromStep = 1,
  toStep = 6,
): { valid: boolean; firstInvalidStep: number | null; errors: Record<string, LocalizedText> } {
  for (let step = fromStep; step <= toStep; step += 1) {
    const res = validateQuoteStep(step, selection)
    if (!res.valid) {
      return {
        valid: false,
        firstInvalidStep: step,
        errors: res.errors,
      }
    }
  }
  return { valid: true, firstInvalidStep: null, errors: {} }
}

export function createDemoContactPreset(locale: LocaleCode): QuoteContactInfo {
  if (locale === 'hu') {
    return {
      companyName: 'Kreatív Minta Logisztika Kft. (Demo)',
      contactName: 'Kovács Ádám (Minta)',
      role: 'Beruházási vezető',
      email: 'minta.kapcsolat@forge-concept.example',
      phone: '+36 1 000 0000',
      notes: 'Demonstrációs megjegyzés: csarnokbővítés és közmű-koordináció előkészítése.',
    }
  }
  return {
    companyName: 'Sample Industrial Logistics Ltd. (Demo)',
    contactName: 'Adam Kovacs (Sample)',
    role: 'Capital Projects Lead',
    email: 'sample.contact@forge-concept.example',
    phone: '+36 1 000 0000',
    notes: 'Demonstration note: preparing industrial hall expansion and utility coordination.',
  }
}
