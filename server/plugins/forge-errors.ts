import { logEvent } from '../utils/forgeLog'

/** Deliberate "switched off" responses are expected states, not failures. */
export const expectedUnavailable = new Set(['Maintenance', 'Submission service disabled', 'Inquiry service is not configured'])

/** Logs every server error (5xx or unexpected) as one redacted JSON line with its request ID. */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, context) => {
    const { statusCode = 500, statusMessage = '' } = error as { statusCode?: number; statusMessage?: string }
    if (statusCode < 500 || expectedUnavailable.has(statusMessage)) return
    logEvent(context.event ?? null, 'error', 'server_error', { status: statusCode, name: error.name, message: error.message })
  })
})
