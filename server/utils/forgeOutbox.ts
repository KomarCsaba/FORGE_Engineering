import { logEvent } from './forgeLog'
import type { H3Event } from 'h3'
import { forgeRequest } from './forgeSupabase'
import { renderEmail, type EmailRecordType, type EmailTemplate, type RenderedEmail } from './forgeEmailTemplates'

export interface OutboxRow {
  id: string
  template: EmailTemplate
  locale: 'hu' | 'en'
  recipient: string
  record_type: EmailRecordType
  reference: string
  attempts: number
}
export interface OutgoingEmail extends RenderedEmail { to: string }
/** Sends one message and resolves with the provider's message ID. */
export type EmailSender = (message: OutgoingEmail) => Promise<string>

export const maxEmailAttempts = 6
const retryDelays = [120, 600, 1800, 7200, 21600]

export function retryDelaySeconds(attempts: number) {
  return retryDelays[Math.min(Math.max(attempts, 1), retryDelays.length) - 1]!
}

export function emailDeliveryEnabled(event: H3Event) {
  return String(useRuntimeConfig(event).emailEnabled) === 'true'
}

/**
 * Classifies a send failure without keeping provider text, which may echo the
 * recipient address. SMTP 5xx replies are permanent and are not retried.
 */
export function classifySendError(error: unknown): { code: string; permanent: boolean } {
  const smtp = Number((error as { responseCode?: unknown })?.responseCode)
  if (Number.isInteger(smtp) && smtp >= 400 && smtp < 600) return { code: `smtp_${smtp}`, permanent: smtp >= 500 }
  const code = (error as { code?: unknown })?.code
  if (typeof code === 'string' && /^[A-Z_]{1,40}$/.test(code)) return { code: code.toLowerCase(), permanent: code === 'EENVELOPE' }
  return { code: 'send_failed', permanent: false }
}

/** Queues confirmation and staff notification emails for a submitted record. Idempotent. */
export async function enqueueRecordEmails(event: H3Event, recordType: EmailRecordType, id: string) {
  if (!emailDeliveryEnabled(event)) return 0
  try {
    return await forgeRequest<number>(event, '/rest/v1/rpc/forge_enqueue_record_emails', { method: 'POST', body: { p_record_type: recordType, p_record_id: id } })
  } catch {
    // The submission itself succeeded; a retried finalize call enqueues again idempotently.
    logEvent(event, 'error', 'email_enqueue_failed', { recordType })
    return 0
  }
}

/** Starts delivery after the response when the platform supports background work. */
export function deliverSoon(event: H3Event) {
  if (!emailDeliveryEnabled(event)) return
  const waitUntil = (event as unknown as { waitUntil?: (promise: Promise<unknown>) => void }).waitUntil
  if (typeof waitUntil !== 'function') return
  waitUntil.call(event, processOutbox(event, { limit: 5 }).catch(() => logEvent(event, 'error', 'email_delivery_failed')))
}

export async function processOutbox(event: H3Event, options: { limit?: number; send?: EmailSender } = {}) {
  const result = { claimed: 0, sent: 0, retrying: 0, dead: 0 }
  if (!emailDeliveryEnabled(event)) return result
  const send = options.send ?? (await import('./forgeMailer')).smtpSender(event)
  const siteUrl = String(useRuntimeConfig(event).public.siteUrl).replace(/\/$/, '')
  const rows = await forgeRequest<OutboxRow[]>(event, '/rest/v1/rpc/forge_claim_outbox', { method: 'POST', body: { p_limit: options.limit ?? 20, p_lease_seconds: 120 } })
  result.claimed = rows.length
  for (const row of rows) {
    let outcome: { ok: true; messageId: string } | { ok: false; code: string; permanent: boolean }
    try {
      const rendered = renderEmail(row.template, row.locale, row.record_type, row.reference, `${siteUrl}/${row.locale}/admin`)
      outcome = { ok: true, messageId: await send({ to: row.recipient, ...rendered }) }
    } catch (error) {
      outcome = { ok: false, ...classifySendError(error) }
    }
    const status = await forgeRequest<string | null>(event, '/rest/v1/rpc/forge_complete_outbox', {
      method: 'POST',
      body: {
        p_id: row.id, p_attempt: row.attempts, p_ok: outcome.ok,
        p_error: outcome.ok ? null : outcome.code,
        p_message_id: outcome.ok ? outcome.messageId : null,
        p_retry_seconds: retryDelaySeconds(row.attempts),
        // A permanent rejection ends retries now; others retry until the attempt limit.
        p_max_attempts: !outcome.ok && outcome.permanent ? row.attempts : maxEmailAttempts,
      },
    })
    if (status === 'sent') result.sent++
    else if (status === 'dead') result.dead++
    else if (status === 'pending') result.retrying++
  }
  if (result.dead) logEvent(event, 'error', 'email_delivery_abandoned', { count: result.dead })
  return result
}
