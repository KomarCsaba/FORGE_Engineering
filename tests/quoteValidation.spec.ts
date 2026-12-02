import { describe, expect, it } from 'vitest'
import { SITE_CONFIG } from '~/config/site'
import {
  applyProjectTypeDependencies,
  createDemoContactPreset,
  createInitialQuoteSelection,
  isValidCalendarYearMonthOrDate,
  mapServiceSlugOrIdToQuoteOption,
  validateDemoFileMetadata,
  validateQuoteDateRange,
  validateQuoteStepsRange,
  validateStep3ProjectDetails,
  validateStep6Contact,
} from '~/utils/quoteValidation'
import { buildReadinessAssessment } from '~/utils/readinessAssessment'

describe('Quote Validation, Dependent Fields & Readiness Engine', () => {
  it('maps service slugs from URL params and handles dependent projectType transitions', () => {
    expect(mapServiceSlugOrIdToQuoteOption('industrial-halls')).toBe('general_contracting')
    expect(mapServiceSlugOrIdToQuoteOption('mep-coordination')).toBe('technical_coordination')

    const initial = createInitialQuoteSelection()
    const renovated = applyProjectTypeDependencies(initial, 'renovation')
    expect(renovated.currentStatus).toBe('existing_building')
    expect(renovated.services).toContain('building_modernization')
  })

  it('validates date ordering and rejects invalid project numeric ranges', () => {
    const badDates = validateQuoteDateRange('2026-08', '2026-05')
    expect(badDates.valid).toBe(false)
    expect(badDates.errors.targetCompletion).toBeDefined()

    const goodDates = validateQuoteDateRange('2026-05', '2027-02')
    expect(goodDates.valid).toBe(true)

    const selection = createInitialQuoteSelection('general_contracting')
    selection.projectType = 'logistics_hub'
    selection.location = 'Győr'
    selection.floorArea = 50 // túl kicsi (<100)
    selection.currentStatus = 'site_selected'
    selection.plannedStart = '2026-05'
    selection.targetCompletion = '2027-02'

    const step3 = validateStep3ProjectDetails(selection)
    expect(step3.valid).toBe(false)
    expect(step3.errors.floorArea).toBeDefined()
  })

  it('validates demo file metadata (type, size, duplicates, max count)', () => {
    const existing = [
      {
        id: '1',
        name: 'plan.pdf',
        sizeBytes: 1024,
        extension: '.pdf',
        mimeType: 'application/pdf',
        category: 'sample' as const,
        addedAt: '2026-01-01',
      },
    ]

    expect(validateDemoFileMetadata({ name: 'malware.exe', sizeBytes: 500 }, existing).valid).toBe(false)
    expect(validateDemoFileMetadata({ name: 'plan.pdf', sizeBytes: 500 }, existing).valid).toBe(false)
    expect(
      validateDemoFileMetadata({ name: 'huge.pdf', sizeBytes: SITE_CONFIG.maxUploadFileSizeBytes + 1 }, existing).valid,
    ).toBe(false)
    expect(validateDemoFileMetadata({ name: 'grid.dwg', sizeBytes: 2048 }, existing).valid).toBe(true)
  })

  it('validates contact preset and computes deterministic readiness assessment', () => {
    const contact = createDemoContactPreset('hu')
    expect(validateStep6Contact(contact).valid).toBe(true)

    const invalidContact = { ...contact, email: 'not-an-email' }
    expect(validateStep6Contact(invalidContact).valid).toBe(false)

    const selection = createInitialQuoteSelection('technical_coordination')
    selection.projectType = 'industrial_facility'
    selection.floorArea = 22000
    selection.readiness = 'design_in_progress'

    const assessment = buildReadinessAssessment(selection)
    expect(assessment.sizeCategory).toBe('large')
    expect(assessment.selectedServiceCount).toBe(1)
    expect(assessment.nextPhases.find((p) => p.status === 'active_focus')?.code).toBe('03')
    expect(assessment.recommendedDocuments.hu.length).toBeGreaterThanOrEqual(3)
  })

  it('rejects impossible calendar dates like 2027-99, 2027-00, and 2026-02-30', () => {
    expect(isValidCalendarYearMonthOrDate('2027-99')).toBe(false)
    expect(isValidCalendarYearMonthOrDate('2027-00')).toBe(false)
    expect(isValidCalendarYearMonthOrDate('2027-13')).toBe(false)
    expect(isValidCalendarYearMonthOrDate('2026-02-30')).toBe(false)
    expect(isValidCalendarYearMonthOrDate('2027-06')).toBe(true)

    expect(validateQuoteDateRange('2027-01', '2027-99').valid).toBe(false)
    expect(validateQuoteDateRange('2027-99', '2028-01').valid).toBe(false)

    // Teljes dátumok azonos hónapon belüli összehasonlítása
    expect(validateQuoteDateRange('2026-12-01', '2026-12-20').valid).toBe(true)
    expect(validateQuoteDateRange('2026-12-20', '2026-12-01').valid).toBe(false)
    expect(validateQuoteDateRange('2026-12-20', '2026-12-20').valid).toBe(false)
    expect(validateQuoteDateRange('2026-12', '2026-12-20').valid).toBe(true)
    expect(validateQuoteDateRange('2026-12-15', '2026-12').valid).toBe(false)
  })

  it('validates all prior steps sequentially so invalid edits cannot be skipped', () => {
    const selection = createInitialQuoteSelection('general_contracting')
    selection.projectType = 'logistics_hub'
    selection.location = 'Győr'
    selection.floorArea = 12000
    selection.currentStatus = 'site_selected'
    selection.plannedStart = '2026-05'
    selection.targetCompletion = '2027-06'
    selection.readiness = 'concept_ready'
    selection.contact = createDemoContactPreset('hu')

    expect(validateQuoteStepsRange(selection, 1, 6).valid).toBe(true)

    // Szimulálunk egy érvénytelenre módosított 3. lépést a 7. lépésről visszalépve
    selection.floorArea = 50
    const check = validateQuoteStepsRange(selection, 1, 6)
    expect(check.valid).toBe(false)
    expect(check.firstInvalidStep).toBe(3)
  })
})
