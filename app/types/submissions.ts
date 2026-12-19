import type { InquiryDocument } from './inquiries'
import type { LeadFields } from './leads'

export const submissionKinds = ['contact', 'career'] as const
export const contactStatuses = ['new', 'reviewing', 'replied', 'closed'] as const
/** Recruitment pipeline. Outcomes are always recorded by a person, never automatically. */
export const careerStatuses = ['new', 'screening', 'interview', 'offer', 'hired', 'not_selected', 'withdrawn'] as const
export const submissionStatuses = [...contactStatuses, ...careerStatuses.filter(status => status !== 'new')] as const
export type SubmissionKind = typeof submissionKinds[number]
export type ContactStatus = typeof contactStatuses[number]
export type CareerStatus = typeof careerStatuses[number]
export type SubmissionStatus = ContactStatus | CareerStatus

export const submissionTerminalStatuses: Record<SubmissionKind, readonly SubmissionStatus[]> = {
  contact: ['closed'],
  career: ['hired', 'not_selected', 'withdrawn'],
}

export function statusesForKind(kind: SubmissionKind): readonly SubmissionStatus[] {
  return kind === 'contact' ? contactStatuses : careerStatuses
}

export interface SubmissionRecord extends LeadFields {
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
