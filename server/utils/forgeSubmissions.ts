import type { H3Event } from 'h3'
import type { SubmissionKind } from '../../app/types/submissions'

export const submissionSelect = 'id,reference,kind,locale,status,payload,documents,submitted_at,updated_at,staff_notes'

export function requireSubmissionEnabled(event: H3Event, kind: SubmissionKind) {
  const config = useRuntimeConfig(event).public
  if (String(config.inquiriesEnabled) !== 'true' || String(kind === 'contact' ? config.contactEnabled : config.careersEnabled) !== 'true') {
    throw createError({ statusCode: 503, statusMessage: 'Submission service disabled' })
  }
}
