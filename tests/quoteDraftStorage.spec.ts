import { describe, expect, it } from 'vitest'
import { createInitialQuoteSelection } from '~/utils/quoteValidation'
import {
  extractNonSensitiveQuoteDraft,
  isMeaningfulQuoteDraft,
  parseSavedQuoteDraft,
} from '~/utils/quoteDraftStorage'

describe('Quote Scoping Draft Persistence & Privacy Guard', () => {
  it('strips personal contact fields and attached files when extracting a draft', () => {
    const selection = createInitialQuoteSelection('general_contracting')
    selection.projectType = 'logistics_hub'
    selection.location = 'Győr'
    selection.floorArea = 18000
    selection.siteArea = 42000
    selection.currentStatus = 'site_selected'
    selection.plannedStart = '2027-03'
    selection.targetCompletion = '2028-06'
    selection.readiness = 'concept_ready'
    selection.documents = [
      {
        id: 'doc-1',
        name: 'confidential-plan.pdf',
        sizeBytes: 2048,
        extension: '.pdf',
        mimeType: 'application/pdf',
        category: 'local_demo',
        addedAt: '2026-12-19T00:00:00Z',
      },
    ]
    selection.contact = {
      companyName: 'Secret Corp',
      contactName: 'Jane Doe',
      role: 'Director',
      email: 'jane@secret.example.com',
      phone: '+36301234567',
      notes: 'Confidential margin note',
    }

    const extracted = extractNonSensitiveQuoteDraft(7, 7, selection)
    const serialized = JSON.stringify(extracted)

    expect(serialized).not.toContain('Secret Corp')
    expect(serialized).not.toContain('Jane Doe')
    expect(serialized).not.toContain('jane@secret.example.com')
    expect(serialized).not.toContain('confidential-plan.pdf')
    expect(extracted.currentStep).toBe(5)
    expect(extracted.highestUnlockedStep).toBe(6)
    expect(extracted.scoping.location).toBe('Győr')
    expect(extracted.scoping.floorArea).toBe(18000)
  })

  it('rejects corrupt JSON, tampered steps, invalid dates, and non-meaningful drafts', () => {
    expect(parseSavedQuoteDraft(null)).toBeNull()
    expect(parseSavedQuoteDraft('{bad-json')).toBeNull()

    const empty = extractNonSensitiveQuoteDraft(1, 1, createInitialQuoteSelection())
    expect(isMeaningfulQuoteDraft(empty)).toBe(false)
    expect(parseSavedQuoteDraft(JSON.stringify(empty))).toBeNull()

    const tampered = JSON.stringify({
      currentStep: 99,
      highestUnlockedStep: 99,
      scoping: {
        projectType: 'not_valid_type',
        services: ['design', 'invalid_service'],
        location: 'Budapest',
        floorArea: -50,
        plannedStart: '2027-99',
        targetCompletion: '2028-04',
        budgetBand: 'bogus',
        readiness: 'concept_ready',
      },
    })

    const parsed = parseSavedQuoteDraft(tampered)
    expect(parsed).not.toBeNull()
    expect(parsed!.currentStep).toBe(5)
    expect(parsed!.highestUnlockedStep).toBe(6)
    expect(parsed!.scoping.projectType).toBe('')
    expect(parsed!.scoping.services).toEqual(['design'])
    expect(parsed!.scoping.floorArea).toBeNull()
    expect(parsed!.scoping.plannedStart).toBe('')
    expect(parsed!.scoping.targetCompletion).toBe('2028-04')
    expect(parsed!.scoping.budgetBand).toBe('undecided')
  })
})
