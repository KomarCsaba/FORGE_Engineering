import { describe, it, expect } from 'vitest'
import { submissionSchema, cvSchema, submissionUpdateSchema } from '../app/utils/submissionSchema'

const contact = { kind: 'contact', locale: 'en', acknowledged: true, payload: { name: 'Test Person', email: 'test@example.com', company: 'Test Company', message: 'A synthetic test message.' } }
const career = { kind: 'career', locale: 'hu', acknowledged: true, payload: { name: 'Test Person', email: 'test@example.com', phone: '', position: 'car-01', message: 'A synthetic cover message.' }, cv: { name: 'resume.pdf', sizeBytes: 1234 } }

describe('contact and careers submission validation', () => {
  it('accepts a contact and application with optional PDF metadata', () => {
    expect(submissionSchema.safeParse(contact).success).toBe(true)
    expect(submissionSchema.safeParse(career).success).toBe(true)
    expect(submissionSchema.safeParse({ ...career, cv: undefined }).success).toBe(true)
  })
  it('requires an acknowledgement, email, supported kind and bounded fields', () => {
    expect(submissionSchema.safeParse({ ...contact, acknowledged: false }).success).toBe(false)
    expect(submissionSchema.safeParse({ ...contact, kind: 'other' }).success).toBe(false)
    expect(submissionSchema.safeParse({ ...contact, payload: { ...contact.payload, email: 'invalid' } }).success).toBe(false)
    expect(submissionSchema.safeParse({ ...contact, payload: { ...contact.payload, message: 'a'.repeat(5001) } }).success).toBe(false)
  })
  it('rejects executable, traversal, empty or oversized uploads', () => {
    for (const [name, sizeBytes] of [['app.exe', 100], ['../cv.pdf', 100], ['cv.pdf', 0], ['cv.pdf', 10485761]]) {
      expect(cvSchema.safeParse({ name, sizeBytes }).success).toBe(false)
    }
  })
  it('limits staff updates to recognized statuses and valid concurrency tokens', () => {
    expect(submissionUpdateSchema.safeParse({ status: 'replied', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' }).success).toBe(true)
    expect(submissionUpdateSchema.safeParse({ status: 'won', staff_notes: '', updated_at: 'invalid' }).success).toBe(false)
  })
})
