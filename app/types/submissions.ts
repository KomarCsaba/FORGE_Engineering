import type { InquiryDocument } from './inquiries'

export const submissionKinds = ['contact', 'career'] as const
export const submissionStatuses = ['new', 'reviewing', 'replied', 'closed'] as const
export type SubmissionKind = typeof submissionKinds[number]
export type SubmissionStatus = typeof submissionStatuses[number]

export interface SubmissionRecord {
  id: string
  reference: string
  kind: SubmissionKind
  locale: 'hu' | 'en'
  status: SubmissionStatus
  payload: { name: string; email: string; message: string; company?: string; position?: string; phone?: string }
  documents: InquiryDocument[]
  submitted_at: string
  updated_at: string
  staff_notes: string
}
