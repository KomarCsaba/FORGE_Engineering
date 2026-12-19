import type { QuoteSelection } from './quote'
import type { LeadFields } from './leads'

export const inquiryStatuses = ['new', 'reviewing', 'consultation', 'proposal_sent', 'won', 'lost'] as const
export type InquiryStatus = typeof inquiryStatuses[number]

export interface InquiryDocument {
  id: string
  name: string
  sizeBytes: number
  path: string
}

export const inquiryTerminalStatuses: readonly InquiryStatus[] = ['won', 'lost']

export interface InquiryRecord extends LeadFields {
  id: string
  reference: string
  locale: 'hu' | 'en'
  status: InquiryStatus
  payload: Omit<QuoteSelection, 'documents'>
  documents: InquiryDocument[]
  submitted_at: string
  updated_at: string
  staff_notes: string
}

export interface InquiryDraft {
  id: string
  token: string
  uploads: { clientId: string; url: string }[]
}
