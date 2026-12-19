import { createHmac } from 'node:crypto'
import { createError, getRequestHeader, getRequestIP, getRequestURL, setHeader } from 'h3'
import type { H3Event } from 'h3'
import { logEvent } from './forgeLog'

export const inquiryBucket = 'forge-inquiry-documents'
/** Public bucket for site images; uploads still need a server-signed URL. */
export const mediaBucket = 'forge-media'

export function forgeBackend(event: H3Event) {
  const config = useRuntimeConfig(event)
  const wanted = String(config.public.inquiriesEnabled) === 'true' || String(config.public.cmsEnabled) === 'true'
  if (!wanted || !config.supabaseUrl || !config.supabaseSecretKey
    || !config.supabasePublishableKey || String(config.inquiryRateLimitSecret).length < 32) {
    throw createError({ statusCode: 503, statusMessage: 'Inquiry service is not configured' })
  }
  const url = String(config.supabaseUrl).replace(/\/$/, '')
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' && !(import.meta.dev && ['localhost', '127.0.0.1'].includes(parsed.hostname))) {
    throw createError({ statusCode: 503, statusMessage: 'Invalid backend configuration' })
  }
  return {
    url,
    secret: String(config.supabaseSecretKey),
    publishable: String(config.supabasePublishableKey),
    rateSecret: String(config.inquiryRateLimitSecret),
  }
}

export function requireSameOrigin(event: H3Event) {
  const origin = getRequestHeader(event, 'origin')
  const site = getRequestHeader(event, 'sec-fetch-site')
  if (site === 'cross-site' || (origin && origin !== getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin)) {
    throw createError({ statusCode: 403, statusMessage: 'Cross-origin request rejected' })
  }
}

type BackendOptions = {
  method?: string
  body?: unknown
  headers?: Record<string, string>
  authToken?: string
  publicKey?: boolean
  allowAuthError?: boolean
  /** Database error codes (e.g. 40001) that become a specific HTTP error instead of a 502. */
  errors?: Record<string, { statusCode: number; statusMessage: string }>
}

/** The backend resource without query string or record IDs, safe to log (e.g. `rest/forge_inquiries`). */
export function backendTarget(path: string) {
  const [service, , ...rest] = path.split('?')[0]!.split('/').filter(Boolean)
  return [service, ...rest.filter(part => !/^[0-9a-f-]{20,}$/i.test(part)).slice(0, 2)].join('/')
}

export async function forgeRequest<T>(event: H3Event, path: string, options: BackendOptions = {}): Promise<T> {
  const backend = forgeBackend(event)
  const key = options.publicKey ? backend.publishable : backend.secret
  const headers: Record<string, string> = { apikey: key, ...options.headers }
  if (options.authToken) headers.Authorization = `Bearer ${options.authToken}`
  else if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  let response: Response
  try {
    response = await fetch(backend.url + path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    })
  } catch (error) {
    logEvent(event, 'error', 'backend_unreachable', { target: backendTarget(path), reason: (error as Error).name })
    throw createError({ statusCode: 502, statusMessage: 'Backend connection failed' })
  }
  if (!response.ok) {
    if (options.allowAuthError && [400, 401, 403, 422].includes(response.status)) {
      throw createError({ statusCode: 401, statusMessage: 'Invalid credentials or session' })
    }
    if (options.errors) {
      const code = await response.clone().json().then((body: { code?: string }) => body?.code).catch(() => undefined)
      const mapped = code ? options.errors[code] : undefined
      if (mapped) throw createError(mapped)
    }
    // Do not leak database messages, keys, or personal data into API responses or logs.
    logEvent(event, 'error', 'backend_request_failed', { target: backendTarget(path), status: response.status })
    throw createError({ statusCode: 502, statusMessage: 'Backend request failed' })
  }
  if (response.status === 204 || response.headers.get('content-length') === '0') return undefined as T
  const raw = await response.text()
  return (raw ? JSON.parse(raw) : undefined) as T
}

async function takeLimit(event: H3Event, material: string, limit: number) {
  const { rateSecret } = forgeBackend(event)
  const hash = createHmac('sha256', rateSecret).update(material).digest('hex')
  const allowed = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_take_rate_limit', {
    method: 'POST',
    body: { p_key: hash, p_limit: limit },
  })
  if (!allowed) {
    setHeader(event, 'Retry-After', 3600)
    throw createError({ statusCode: 429, statusMessage: 'Too many requests; try again later' })
  }
}

/** Hourly limit per client address. */
export async function takeForgeRateLimit(event: H3Event, scope: string, limit: number) {
  // Vercel supplies this header; do not trust arbitrary X-Forwarded-For values.
  const address = (process.env.VERCEL ? getRequestHeader(event, 'x-vercel-forwarded-for') : undefined)
    || getRequestIP(event) || 'unknown'
  await takeLimit(event, `${scope}:${address}`, limit)
}

/**
 * Hourly limit keyed on a value (a normalised email address) instead of the client address,
 * or on the scope alone (value null) for a site-wide cap. Only an HMAC of the key is stored.
 */
export async function takeForgeKeyLimit(event: H3Event, scope: string, value: string | null, limit: number) {
  await takeLimit(event, value === null ? `global:${scope}` : `${scope}#${value.trim().toLowerCase()}`, limit)
}

/** Reads at most `count` leading bytes of a stored object with the server key (content checks). */
export async function forgeStorageBytes(event: H3Event, path: string, count: number, bucket = inquiryBucket): Promise<Uint8Array> {
  const backend = forgeBackend(event)
  const headers: Record<string, string> = { apikey: backend.secret, Range: `bytes=0-${count - 1}` }
  if (backend.secret.startsWith('eyJ')) headers.Authorization = `Bearer ${backend.secret}`
  let response: Response
  try {
    response = await fetch(`${backend.url}/storage/v1/object/authenticated/${bucket}/${storagePath(path)}`, {
      headers, signal: AbortSignal.timeout(15000), redirect: 'error',
    })
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Backend connection failed' })
  }
  if (!response.ok) throw createError({ statusCode: 502, statusMessage: 'Backend request failed' })
  // Never buffer more than requested, even if the range header is ignored.
  const reader = response.body?.getReader()
  const out = new Uint8Array(count)
  let filled = 0
  while (reader && filled < count) {
    const { done, value } = await reader.read()
    if (done) break
    const take = Math.min(value.length, count - filled)
    out.set(value.subarray(0, take), filled)
    filled += take
  }
  await reader?.cancel().catch(() => {})
  return out.subarray(0, filled)
}

export function storagePath(path: string) {
  return path.split('/').map(segment => encodeURIComponent(segment)).join('/')
}

export function storageSignedUrl(event: H3Event, relative: string) {
  // Storage returns a relative URL, not a fully qualified URL.
  if (!relative.startsWith('/object/')) throw createError({ statusCode: 502, statusMessage: 'Invalid storage response' })
  return new URL(forgeBackend(event).url + '/storage/v1' + relative)
}
