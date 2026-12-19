/** One record held about a person, found by the email address they submitted with. */
export interface PersonRecord {
  record_type: 'inquiry' | 'contact' | 'career'
  id: string
  reference: string
  state: 'draft' | 'submitted'
  status: string
  created_at: string
  submitted_at: string | null
  documents: number
}

export interface ErasureResult {
  references: string[]
  /** Stored documents that could not be deleted now; the daily cleanup removes them. */
  pendingFiles: number
}
