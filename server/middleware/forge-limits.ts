import { createError, defineEventHandler, getRequestHeader, getRequestURL, setResponseHeaders } from 'h3'
import type { H3Event } from 'h3'
import { requestId } from '../utils/forgeLog'

/** Largest JSON body any FORGE API accepts (the quote form is the biggest, ~20 KB). */
export const maxApiBodyBytes = 64 * 1024

/**
 * Applies to /api/forge/** only. Files never pass through these routes (they go straight to
 * storage on signed URLs), so every body is small JSON: oversized, chunked or non-JSON bodies
 * are refused before any handler reads them.
 */
export function enforceApiLimits(event: H3Event) {
  if (!getRequestURL(event).pathname.startsWith('/api/forge/')) return
  requestId(event)
  setResponseHeaders(event, {
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
  })
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(event.method)) return
  const length = getRequestHeader(event, 'content-length')
  const chunked = /chunked/i.test(getRequestHeader(event, 'transfer-encoding') ?? '')
  if (chunked && length === undefined) throw createError({ statusCode: 411, statusMessage: 'Content length required' })
  const bytes = Number(length ?? 0)
  if (!Number.isFinite(bytes) || bytes < 0 || bytes > maxApiBodyBytes) throw createError({ statusCode: 413, statusMessage: 'Request body too large' })
  // Scheduler calls to internal workers carry no meaningful body; they are authenticated instead.
  const internal = getRequestURL(event).pathname.startsWith('/api/forge/internal/')
  if (bytes > 0 && !internal && !/^application\/json\b/i.test(getRequestHeader(event, 'content-type') ?? '')) {
    throw createError({ statusCode: 415, statusMessage: 'JSON body required' })
  }
}

export default defineEventHandler(enforceApiLimits)
