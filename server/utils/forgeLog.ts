import { randomUUID } from 'node:crypto'
import { getRequestHeader, getRequestURL, setResponseHeader, type H3Event } from 'h3'

type Level = 'info' | 'warn' | 'error'
type Field = string | number | boolean | null | undefined

const emailPattern = /[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+/g
const secretPattern = /\b(eyJ[\w-]{10,}\.[\w-]+\.[\w-]+|sb_(secret|publishable)_[\w-]+|Bearer\s+\S+)/g

/** Removes email addresses and credentials and caps length, so logs never hold personal data. */
export function redact(value: string) {
  return value.replace(emailPattern, '[email]').replace(secretPattern, '[secret]').slice(0, 200)
}

/**
 * One request ID per API call: Vercel's own ID when present (so it matches Vercel's request log),
 * otherwise a random one. Returned to the browser as `X-Request-Id` for support requests.
 */
export function requestId(event: H3Event) {
  const context = event.context as { forgeRequestId?: string }
  if (!context.forgeRequestId) {
    const incoming = getRequestHeader(event, 'x-vercel-id')
    context.forgeRequestId = incoming && /^[\w:.-]{1,120}$/.test(incoming) ? incoming : randomUUID()
    setResponseHeader(event, 'X-Request-Id', context.forgeRequestId)
  }
  return context.forgeRequestId
}

/**
 * Writes one JSON line to the server log (Vercel → Logs). Only the path is logged, never the
 * query string or body; string fields are redacted.
 */
export function logEvent(event: H3Event | null, level: Level, name: string, fields: Record<string, Field> = {}) {
  const line: Record<string, Field> = { time: new Date().toISOString(), level, event: name }
  // Logging must never break the request it describes.
  try {
    if (event) {
      line.requestId = requestId(event)
      line.method = event.method
      line.path = redact(getRequestURL(event).pathname)
    }
  } catch {
    line.requestId = null
  }
  for (const [key, value] of Object.entries(fields)) line[key] = typeof value === 'string' ? redact(value) : value
  const text = JSON.stringify(line)
  if (level === 'error') console.error(text)
  else if (level === 'warn') console.warn(text)
  else console.info(text)
}
