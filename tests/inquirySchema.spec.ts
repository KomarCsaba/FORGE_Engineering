import { describe, expect, it } from 'vitest'
import { finalizeInquirySchema, inquirySubmissionSchema, staffUpdateSchema } from '../app/utils/inquirySchema'

function validRequest() {
  return {
    locale: 'en',
    acknowledged: true,
    selection: {
      projectType: 'logistics_hub',
      services: ['design'],
      location: 'Budapest',
      floorArea: 15000,
      siteArea: null,
      currentStatus: 'site_selected',
      plannedStart: '2027-06',
      targetCompletion: '2028-04',
      budgetBand: 'tier_2',
      readiness: 'concept_ready',
      documents: [{
        id: 'doc-1', name: 'site.pdf', sizeBytes: 12345, extension: '.pdf',
        mimeType: 'application/pdf', category: 'local_demo', addedAt: '2026-12-19T13:00:00Z',
      }],
      contact: { companyName: 'Example Company', contactName: 'Test User', role: 'Director', email: 'test@example.com', phone: '+36 30 123 4567', notes: '' },
    },
  }
}

describe('Live inquiry validation', () => {
  it('accepts a complete project brief with optional private attachments', () => {
    expect(inquirySubmissionSchema.safeParse(validRequest()).success).toBe(true)
    const request = validRequest()
    request.selection.documents = []
    expect(inquirySubmissionSchema.safeParse(request).success).toBe(true)
  })

  it('rejects duplicate documents, sample files, path separators and oversized files', () => {
    const variants = [
      { ...validRequest().selection.documents[0]!, category: 'sample' },
      { ...validRequest().selection.documents[0]!, name: '../site.pdf' },
      { ...validRequest().selection.documents[0]!, sizeBytes: 11 * 1024 * 1024 },
      { ...validRequest().selection.documents[0]!, name: 'site.exe' },
    ]
    for (const file of variants) {
      const request = validRequest()
      request.selection.documents = [file]
      expect(inquirySubmissionSchema.safeParse(request).success).toBe(false)
    }
    const request = validRequest()
    request.selection.documents.push({ ...request.selection.documents[0]! })
    expect(inquirySubmissionSchema.safeParse(request).success).toBe(false)
  })

  it('rejects non-business statuses, invalid dates and missing acknowledgement', () => {
    const request = validRequest()
    request.selection.currentStatus = 'unknown'
    expect(inquirySubmissionSchema.safeParse(request).success).toBe(false)
    expect(inquirySubmissionSchema.safeParse({ ...validRequest(), acknowledged: false }).success).toBe(false)
    const badDates = validRequest()
    badDates.selection.targetCompletion = '2027-02'
    expect(inquirySubmissionSchema.safeParse(badDates).success).toBe(false)
  })

  it('requires an opaque token to finalize and an expected timestamp to update', () => {
    const id = '0943e525-12b9-4c40-aea8-48a795ea5a07'
    expect(finalizeInquirySchema.safeParse({ id, token: 'a'.repeat(64) }).success).toBe(true)
    expect(finalizeInquirySchema.safeParse({ id, token: 'guess' }).success).toBe(false)
    expect(staffUpdateSchema.safeParse({ status: 'won', staff_notes: '', updated_at: '2026-12-19T15:00:00+00:00' }).success).toBe(true)
    expect(staffUpdateSchema.safeParse({ status: 'unknown', staff_notes: '', updated_at: '2026-12-19T15:00:00Z' }).success).toBe(false)
  })
})
