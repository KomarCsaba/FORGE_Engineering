import { z } from 'zod'
import { submissionStatuses } from '../types/submissions'
import { leadUpdateFields } from './leadSchema'

const identity = {
  name: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(8).max(5000),
}

export const contactFormSchema = z.object({ ...identity, company: z.string().trim().min(2).max(200) })
export const cvSchema = z.object({
  name: z.string().trim().min(5).max(180).refine(name => name.toLowerCase().endsWith('.pdf') && !name.includes('/') && !name.includes('\\') && Array.from(name).every(char => char.charCodeAt(0) >= 32 && char.charCodeAt(0) !== 127)),
  sizeBytes: z.number().int().positive().max(10 * 1024 * 1024),
})
export const careerFormSchema = z.object({
  ...identity,
  position: z.string().trim().min(1).max(120),
  phone: z.union([z.literal(''), z.string().trim().regex(/^[+\d\s()-]{6,24}$/)]),
})
const envelope = { locale: z.enum(['hu', 'en']), acknowledged: z.literal(true) }
export const submissionSchema = z.discriminatedUnion('kind', [
  z.object({ ...envelope, kind: z.literal('contact'), payload: contactFormSchema }),
  z.object({ ...envelope, kind: z.literal('career'), payload: careerFormSchema, cv: cvSchema.optional() }),
])
export const submissionUpdateSchema = z.object({
  status: z.enum(submissionStatuses),
  staff_notes: z.string().trim().max(5000),
  updated_at: z.iso.datetime({ offset: true }),
  ...leadUpdateFields,
}).partial({ priority: true, assignee_id: true, follow_up_at: true })
