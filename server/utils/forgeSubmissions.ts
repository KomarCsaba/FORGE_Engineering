import type { H3Event } from 'h3'
import type { SubmissionKind } from '../../app/types/submissions'

export function requireSubmissionEnabled(event: H3Event, kind: SubmissionKind) {
  const config = useRuntimeConfig(event).public
  if (String(config.inquiriesEnabled) !== 'true' || String(kind === 'contact' ? config.contactEnabled : config.careersEnabled) !== 'true') {
    throw createError({ statusCode: 503, statusMessage: 'Submission service disabled' })
  }
}

/**
 * Maintenance mode: no new drafts are started. Finalizing a draft that was already started is
 * still allowed, so nothing a visitor has uploaded is lost when maintenance begins.
 */
export function requireAcceptingSubmissions(event: H3Event) {
  if (String(useRuntimeConfig(event).public.maintenanceMode) === 'true') {
    setResponseHeader(event, 'Retry-After', 1800)
    throw createError({ statusCode: 503, statusMessage: 'Maintenance' })
  }
}
