import { describe, expect, it } from 'vitest'
import { createInitialQuoteSelection } from '~/utils/quoteValidation'
import { buildReadinessAssessment } from '~/utils/readinessAssessment'
import type { QuoteReadinessStage } from '~/types/quote'

describe('Project Readiness Rules Engine', () => {
  it('marks sizeCategory as unspecified when floorArea is missing, zero, or non-finite', () => {
    const missingArea = createInitialQuoteSelection('design')
    missingArea.projectType = 'industrial_facility'
    missingArea.floorArea = null

    const missingAssessment = buildReadinessAssessment(missingArea)
    expect(missingAssessment.sizeCategory).toBe('unspecified')
    expect(missingAssessment.coordinationFocus.hu).toContain('még nincs meghatározva')
    expect(missingAssessment.coordinationFocus.en.toLowerCase()).toContain('not yet specified')

    const zeroArea = { ...missingArea, floorArea: 0 }
    expect(buildReadinessAssessment(zeroArea).sizeCategory).toBe('unspecified')

    const nanArea = { ...missingArea, floorArea: Number.NaN }
    expect(buildReadinessAssessment(nanArea).sizeCategory).toBe('unspecified')
  })

  it('classifies compact, medium, large, and mega scales deterministically from floorArea', () => {
    const base = createInitialQuoteSelection('general_contracting')

    expect(buildReadinessAssessment({ ...base, floorArea: 3200 }).sizeCategory).toBe('compact')
    expect(buildReadinessAssessment({ ...base, floorArea: 8000 }).sizeCategory).toBe('medium')
    expect(buildReadinessAssessment({ ...base, floorArea: 22000 }).sizeCategory).toBe('large')
    expect(buildReadinessAssessment({ ...base, floorArea: 42000 }).sizeCategory).toBe('mega')
  })

  it('computes phase completion, active focus, and upcoming states across all readiness stages', () => {
    const stages: Array<{ stage: QuoteReadinessStage; activeCode: string; completedCount: number }> = [
      { stage: 'initial_idea', activeCode: '01', completedCount: 0 },
      { stage: 'concept_ready', activeCode: '02', completedCount: 1 },
      { stage: 'design_in_progress', activeCode: '03', completedCount: 2 },
      { stage: 'execution_plans_ready', activeCode: '04', completedCount: 3 },
      { stage: 'contractor_selection', activeCode: '05', completedCount: 4 },
    ]

    for (const item of stages) {
      const selection = createInitialQuoteSelection('project_management')
      selection.floorArea = 10000
      selection.readiness = item.stage

      const result = buildReadinessAssessment(selection)
      const activePhase = result.nextPhases.find((p) => p.status === 'active_focus')
      const completedPhases = result.nextPhases.filter((p) => p.status === 'completed_concept')

      expect(activePhase?.code).toBe(item.activeCode)
      expect(completedPhases.length).toBe(item.completedCount)
      expect(result.readinessStage).toBe(item.stage)
    }
  })

  it('tailors recommended documents and focus notes to renovation, BIM coordination, cost planning, and contracting', () => {
    const selection = createInitialQuoteSelection('building_modernization')
    selection.projectType = 'renovation'
    selection.services = ['building_modernization', 'technical_coordination', 'cost_planning', 'general_contracting']
    selection.floorArea = 9500
    selection.readiness = 'concept_ready'

    const result = buildReadinessAssessment(selection)
    expect(result.selectedServiceCount).toBe(4)
    expect(result.recommendedDocuments.en.some((d) => d.includes('Existing building survey'))).toBe(true)
    expect(result.recommendedDocuments.en.some((d) => d.includes('BIM execution framework'))).toBe(true)
    expect(result.recommendedDocuments.en.some((d) => d.includes('Bill of Quantities'))).toBe(true)
    expect(result.recommendedDocuments.en.some((d) => d.includes('Site mobilization'))).toBe(true)
    expect(result.coordinationFocus.en.toLowerCase()).toContain('existing asset modernization')
  })

  it('always produces at least three bilingual recommended documents', () => {
    const minimal = createInitialQuoteSelection()
    minimal.floorArea = 1500
    minimal.readiness = 'execution_plans_ready'

    const result = buildReadinessAssessment(minimal)
    expect(result.recommendedDocuments.hu.length).toBeGreaterThanOrEqual(3)
    expect(result.recommendedDocuments.en.length).toBe(result.recommendedDocuments.hu.length)
  })
})
