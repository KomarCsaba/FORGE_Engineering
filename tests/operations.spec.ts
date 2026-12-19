import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createError, H3Event, setResponseHeader } from 'h3'
import { logEvent, redact, requestId } from '../server/utils/forgeLog'
import { checkHealth, resetHealthCache } from '../server/utils/forgeHealth'

const { backend, request } = vi.hoisted(() => ({ backend: vi.fn(), request: vi.fn() }))
vi.mock('../server/utils/forgeSupabase', async importOriginal => ({
  ...await importOriginal<typeof import('../server/utils/forgeSupabase')>(),
  forgeBackend: backend,
  forgeRequest: request,
}))

const makeEvent = (url = '/api/forge/inquiries', headers: Record<string, string> = {}) =>
  new H3Event(new Request('https://forge.test' + url, { method: 'POST', headers })) as H3Event & { res: { headers: Headers } }

beforeEach(() => { vi.resetAllMocks(); resetHealthCache() })
afterEach(() => vi.restoreAllMocks())

describe('Migration history', () => {
  const files = readdirSync(fileURLToPath(new URL('../supabase/migrations/', import.meta.url)))
  it('names every migration <14-digit version>_<name>.sql with a unique version', () => {
    for (const file of files) expect(file).toMatch(/^\d{14}_[a-z0-9_]+\.sql$/)
    const versions = files.map(file => file.slice(0, 14))
    expect(new Set(versions).size).toBe(versions.length)
  })
  it('matches the versions recorded in the hosted Supabase project', () => {
    // Update together with the file name whenever a migration is applied (docs/operations.md).
    expect(files.map(file => file.slice(0, 14)).sort()).toEqual([
      '20261219150705', '20261219151953', '20261219155453', '20261219163832', '20261219165427', '20261219171821', '20261219174248',
    ])
  })
})

describe('Structured, redacted logs', () => {
  it('removes email addresses and credentials and caps length', () => {
    expect(redact('failed for Jane.Doe@example.com and a@b.hu')).toBe('failed for [email] and [email]')
    expect(redact('Bearer abc.def sb_secret_123 eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig')).toBe('[secret] [secret] [secret]')
    expect(redact('x'.repeat(500))).toHaveLength(200)
  })
  it('writes one JSON line with the request ID and path, never the query string', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const event = makeEvent('/api/forge/admin/inquiries?q=jane@example.com')
    logEvent(event, 'error', 'backend_request_failed', { status: 502, note: 'user jane@example.com' })
    const line = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(line).toMatchObject({ level: 'error', event: 'backend_request_failed', path: '/api/forge/admin/inquiries', status: 502, note: 'user [email]' })
    expect(line.requestId).toBe(requestId(event))
    expect(JSON.stringify(line)).not.toContain('jane')
  })
  it("reuses Vercel's request ID when valid and returns it to the client", () => {
    const event = makeEvent('/api/forge/x', { 'x-vercel-id': 'fra1::abc123-1700000000' })
    expect(requestId(event)).toBe('fra1::abc123-1700000000')
    expect(event.res.headers.get('x-request-id')).toBe('fra1::abc123-1700000000')
    const forged = makeEvent('/api/forge/x', { 'x-vercel-id': '<script>' })
    expect(requestId(forged)).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe('Health endpoint', () => {
  it('reports ok, failing and not-configured states without details', async () => {
    request.mockResolvedValue([])
    expect(await checkHealth(makeEvent(), 1000)).toMatchObject({ status: 'ok', database: 'ok' })
    resetHealthCache()
    request.mockRejectedValue(new Error('down'))
    expect(await checkHealth(makeEvent(), 2000)).toMatchObject({ status: 'degraded', database: 'failing' })
    resetHealthCache()
    backend.mockImplementation(() => { throw new Error('not configured') })
    expect(await checkHealth(makeEvent(), 3000)).toMatchObject({ status: 'ok', database: 'not_configured' })
  })
  it('caches the result for 30 seconds so it cannot be used to load the database', async () => {
    request.mockResolvedValue([])
    await checkHealth(makeEvent(), 0)
    await checkHealth(makeEvent(), 29_000)
    expect(request).toHaveBeenCalledTimes(1)
    await checkHealth(makeEvent(), 31_000)
    expect(request).toHaveBeenCalledTimes(2)
  })
})

describe('Maintenance mode', () => {
  let maintenance = false
  let requireAcceptingSubmissions: (event: H3Event) => void
  beforeAll(async () => {
    vi.stubGlobal('useRuntimeConfig', () => ({ public: { maintenanceMode: maintenance } }))
    vi.stubGlobal('createError', createError)
    vi.stubGlobal('setResponseHeader', setResponseHeader)
    requireAcceptingSubmissions = (await import('../server/utils/forgeSubmissions')).requireAcceptingSubmissions
  })
  it('refuses new submissions with 503 and Retry-After only while switched on', () => {
    maintenance = false
    expect(() => requireAcceptingSubmissions(makeEvent())).not.toThrow()
    maintenance = true
    const event = makeEvent()
    expect(() => requireAcceptingSubmissions(event)).toThrow(expect.objectContaining({ statusCode: 503 }))
    expect(event.res.headers.get('retry-after')).toBe('1800')
  })
  it('blocks starting both kinds of submission, but never finalizing one already in progress', () => {
    const source = (file: string) => readFileSync(fileURLToPath(new URL(`../server/api/forge/${file}`, import.meta.url)), 'utf8')
    for (const form of ['inquiries', 'submissions']) {
      expect(source(`${form}/index.post.ts`)).toContain('requireAcceptingSubmissions(event)')
      expect(source(`${form}/finalize.post.ts`)).not.toContain('requireAcceptingSubmissions')
    }
  })
})
