import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createError, type H3Event } from 'h3'
import { canAccessStaffArea, staffRoles, type StaffRole } from '../app/types/staff'
import { inspectForgeStaff, publicStaff, requireForgeStaff } from '../server/utils/forgeStaff'
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const { request, cookie, body, param, bytes } = vi.hoisted(() => ({ request: vi.fn(), cookie: vi.fn(), body: vi.fn(), param: vi.fn(), bytes: vi.fn() }))
vi.mock('h3', async importOriginal => ({ ...await importOriginal<typeof import('h3')>(), getCookie: cookie }))
vi.mock('../server/utils/forgeSupabase', () => ({
  forgeRequest: request,
  requireSameOrigin: vi.fn(),
  takeForgeRateLimit: vi.fn(),
  takeForgeKeyLimit: vi.fn(),
  forgeStorageBytes: bytes,
  inquiryBucket: 'forge-inquiry-documents',
  mediaBucket: 'forge-media',
  storagePath: (path: string) => path,
  storageSignedUrl: (_: H3Event, path: string) => new URL('https://synthetic.example' + path),
}))
const event = {} as H3Event
const userId = 'c523d33d-551d-46b0-a251-48ecc2ef8511'
const sessionId = 'ee1a746b-4d02-42f3-935a-449d377dfafa'
const factorId = 'b92134a0-3f21-43b5-8088-c92b50b579c7'
const draftId = '4acff0ec-4b13-45cc-9797-a86aab7bf52e'
const token = 'a'.repeat(64)
const hash = createHash('sha256').update(token).digest('hex')
const signedToken = (aal: 'aal1' | 'aal2' = 'aal2') => 'synthetic.' + Buffer.from(JSON.stringify({ sub: userId, session_id: sessionId, exp: Math.floor(Date.now()/1000)+3600, aal })).toString('base64url') + '.signature'
function auth(role: StaffRole, options: { active?: boolean; valid?: boolean; aal?: 'aal1' | 'aal2' } = {}) {
  cookie.mockReturnValue(signedToken(options.aal))
  request.mockImplementation(async (_event, path: string) => {
    if (path === '/auth/v1/user') return { id: userId, email: 'staff@example.test', email_confirmed_at: '2026-01-01', factors: [{ id: factorId, status: 'verified', factor_type: 'totp' }] }
    if (path.startsWith('/rest/v1/forge_staff?')) return options.active === false ? [] : [{ user_id: userId, role }]
    if (path === '/rest/v1/rpc/forge_check_staff_session') return options.valid !== false
    throw Error('Unexpected request: ' + path)
  })
}

type Handler = (event: H3Event) => Promise<unknown>
let quoteFinalize: Handler
let submissionFinalize: Handler
let contactCreate: Handler
let submissionPatch: Handler
let submissionDownload: Handler
let quoteList: Handler
let staffDirectory: Handler
let protectedHandlers: [string, Handler][]
let protectedRouteFiles: string[]
/** Admin routes that are intentionally reachable without a valid staff session. */
const publicAdminRoutes = ['session.post.ts', 'session.delete.ts', 'recovery/request.post.ts', 'recovery/complete.post.ts']
beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (handler: Handler) => handler)
  vi.stubGlobal('createError', createError)
  vi.stubGlobal('readBody', body)
  vi.stubGlobal('getRouterParam', param)
  vi.stubGlobal('getRouterParams', () => ({ id: draftId, documentId: factorId }))
  vi.stubGlobal('getQuery', () => ({}))
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { inquiriesEnabled: true, careersEnabled: true, contactEnabled: true, cmsEnabled: true } }))
  quoteFinalize = (await import('../server/api/forge/inquiries/finalize.post')).default as Handler
  submissionFinalize = (await import('../server/api/forge/submissions/finalize.post')).default as Handler
  contactCreate = (await import('../server/api/forge/submissions/index.post')).default as Handler
  submissionPatch = (await import('../server/api/forge/admin/submissions/[id].patch')).default as Handler
  submissionDownload = (await import('../server/api/forge/admin/submissions/[id]/documents/[documentId].get')).default as Handler
  quoteList = (await import('../server/api/forge/admin/inquiries/index.get')).default as Handler
  staffDirectory = (await import('../server/api/forge/admin/staff/index.get')).default as Handler
  protectedHandlers = [
    ['quote list', quoteList], ['submission update', submissionPatch], ['submission download', submissionDownload], ['staff directory', staffDirectory],
    ['quote update', (await import('../server/api/forge/admin/inquiries/[id].patch')).default as Handler],
    ['quote download', (await import('../server/api/forge/admin/inquiries/[id]/documents/[documentId].get')).default as Handler],
    ['contact/recruitment list', (await import('../server/api/forge/admin/submissions/index.get')).default as Handler],
    ['staff update', (await import('../server/api/forge/admin/staff/[id].patch')).default as Handler],
    ['staff invite', (await import('../server/api/forge/admin/staff/invite.post')).default as Handler],
    ['audit', (await import('../server/api/forge/admin/audit.get')).default as Handler],
    ['draft cleanup', (await import('../server/api/forge/admin/cleanup.post')).default as Handler],
    ['MFA enrollment', (await import('../server/api/forge/admin/mfa/enroll.post')).default as Handler],
    ['MFA verification', (await import('../server/api/forge/admin/mfa/verify.post')).default as Handler],
    ['MFA removal', (await import('../server/api/forge/admin/mfa/[id].delete')).default as Handler],
    ['revoke sessions', (await import('../server/api/forge/admin/session/revoke-all.post')).default as Handler],
    ['session info', (await import('../server/api/forge/admin/session.get')).default as Handler],
    ['assignees', (await import('../server/api/forge/admin/assignees.get')).default as Handler],
    ['activity history', (await import('../server/api/forge/admin/activity/[area]/[id].get')).default as Handler],
    ['activity entry', (await import('../server/api/forge/admin/activity/[area]/[id].post')).default as Handler],
    ['summary', (await import('../server/api/forge/admin/summary.get')).default as Handler],
    ['export', (await import('../server/api/forge/admin/export.get')).default as Handler],
    ['staff notifications', (await import('../server/api/forge/admin/staff/[id]/notifications.post')).default as Handler],
    ['personal data lookup', (await import('../server/api/forge/admin/privacy/lookup.post')).default as Handler],
    ['personal data export', (await import('../server/api/forge/admin/privacy/export.post')).default as Handler],
    ['personal data erasure', (await import('../server/api/forge/admin/privacy/erase.post')).default as Handler],
    ['content list', (await import('../server/api/forge/admin/content/index.get')).default as Handler],
    ['content preview', (await import('../server/api/forge/admin/content/preview/[collection].get')).default as Handler],
    ['content item', (await import('../server/api/forge/admin/content/[collection]/[id].get')).default as Handler],
    ['content save', (await import('../server/api/forge/admin/content/[collection]/[id].put')).default as Handler],
    ['content delete', (await import('../server/api/forge/admin/content/[collection]/[id].delete')).default as Handler],
    ['content publish', (await import('../server/api/forge/admin/content/[collection]/[id]/publish.post')).default as Handler],
    ['content unpublish', (await import('../server/api/forge/admin/content/[collection]/[id]/unpublish.post')).default as Handler],
    ['content history', (await import('../server/api/forge/admin/content/[collection]/[id]/revisions.get')).default as Handler],
    ['content restore', (await import('../server/api/forge/admin/content/restore.post')).default as Handler],
    ['content import', (await import('../server/api/forge/admin/content/import.post')).default as Handler],
    ['media list', (await import('../server/api/forge/admin/media/index.get')).default as Handler],
    ['media upload', (await import('../server/api/forge/admin/media/index.post')).default as Handler],
    ['media finalize', (await import('../server/api/forge/admin/media/[id]/finalize.post')).default as Handler],
    ['media delete', (await import('../server/api/forge/admin/media/[id].delete')).default as Handler],
  ]
  protectedRouteFiles = [
    'inquiries/index.get.ts', 'submissions/[id].patch.ts', 'submissions/[id]/documents/[documentId].get.ts', 'staff/index.get.ts',
    'inquiries/[id].patch.ts', 'inquiries/[id]/documents/[documentId].get.ts', 'submissions/index.get.ts', 'staff/[id].patch.ts',
    'staff/invite.post.ts', 'audit.get.ts', 'cleanup.post.ts', 'mfa/enroll.post.ts', 'mfa/verify.post.ts', 'mfa/[id].delete.ts',
    'session/revoke-all.post.ts', 'session.get.ts', 'assignees.get.ts', 'activity/[area]/[id].get.ts', 'activity/[area]/[id].post.ts',
    'summary.get.ts', 'export.get.ts', 'staff/[id]/notifications.post.ts',
    'privacy/lookup.post.ts', 'privacy/export.post.ts', 'privacy/erase.post.ts',
    'content/index.get.ts', 'content/preview/[collection].get.ts', 'content/[collection]/[id].get.ts', 'content/[collection]/[id].put.ts', 'content/[collection]/[id].delete.ts', 'content/[collection]/[id]/publish.post.ts', 'content/[collection]/[id]/unpublish.post.ts', 'content/[collection]/[id]/revisions.get.ts', 'content/restore.post.ts', 'content/import.post.ts', 'media/index.get.ts', 'media/index.post.ts', 'media/[id]/finalize.post.ts', 'media/[id].delete.ts',
  ]
})
beforeEach(() => {
  vi.resetAllMocks()
  param.mockReturnValue(draftId)
  bytes.mockResolvedValue(new TextEncoder().encode('%PDF-1.7 synthetic'))
})

describe('Protected server routes and staff authorization (simulated Auth/REST provider)', () => {
  it('enforces explicit permissions for every role', () => {
    const expected = { admin: '111111111', sales: '111110000', engineering: '111000000', hr: '000000111', editor: '000000000', publisher: '000000000', viewer: '100100000' }
    for (const role of staffRoles) {
      const actual = (['quotes','contact','career'] as const).flatMap(area => (['read','update','download'] as const).map(action => Number(canAccessStaffArea(role, area, action)))).join('')
      expect(actual).toBe(expected[role])
    }
  })
  it('rejects anonymous access before accessing the backend', async () => {
    await expect(quoteList(event)).rejects.toMatchObject({ statusCode: 401 })
    await expect(staffDirectory(event)).rejects.toMatchObject({ statusCode: 401 })
    expect(request).not.toHaveBeenCalled()
  })
  it('requires authentication and active, unrevoked sessions on every protected route', async () => {
    for (const [name, handler] of protectedHandlers) {
      cookie.mockReturnValue(undefined)
      await expect(handler(event), name).rejects.toMatchObject({ statusCode: 401 })
      auth('admin', { active: false })
      await expect(handler(event), name).rejects.toMatchObject({ statusCode: 403 })
      auth('admin', { valid: false })
      await expect(handler(event), name).rejects.toMatchObject({ statusCode: 401 })
    }
  })
  it('covers every admin API route with the authentication checks above', () => {
    const root = fileURLToPath(new URL('../server/api/forge/admin/', import.meta.url))
    const files = readdirSync(root, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.ts'))
      .map(entry => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'))
    expect(protectedRouteFiles).toHaveLength(protectedHandlers.length)
    expect([...files].sort()).toEqual([...protectedRouteFiles, ...publicAdminRoutes].sort())
  })
  it('rejects a disabled staff account and a revoked session', async () => {
    auth('admin', { active: false })
    await expect(requireForgeStaff(event)).rejects.toMatchObject({ statusCode: 403 })
    auth('admin', { valid: false })
    await expect(requireForgeStaff(event)).rejects.toMatchObject({ statusCode: 401 })
  })
  it('requires MFA even after password sign-in', async () => {
    auth('admin', { aal: 'aal1' })
    await expect(quoteList(event)).rejects.toMatchObject({ statusCode: 403 })
    const staff = await requireForgeStaff(event, { pendingMfa: true })
    expect(staff.mfaVerified).toBe(false)
    expect(publicStaff(staff)).not.toHaveProperty('token')
    expect(publicStaff(staff)).not.toHaveProperty('sessionId')
  })
  it('validates Auth before honoring claims, and registers a verified session', async () => {
    auth('admin')
    const staff = await inspectForgeStaff(event, signedToken(), true)
    expect(staff.mfaVerified).toBe(true)
    expect(request.mock.calls[0]?.[1]).toBe('/auth/v1/user')
    expect(request.mock.calls[2]?.[2].body.p_register).toBe(true)
  })
  it('limits content changes by role before any content is read or changed', async () => {
    const handler = (name: string) => protectedHandlers.find(([n]) => n === name)![1]
    const denied: [string, StaffRole[]][] = [
      ['content list', ['viewer', 'sales', 'engineering', 'hr']],
      ['content save', ['viewer', 'sales', 'engineering', 'hr']],
      ['media upload', ['viewer', 'sales', 'engineering', 'hr']],
      ['content publish', ['editor', 'viewer', 'sales']],
      ['content unpublish', ['editor', 'viewer']],
      ['content delete', ['editor', 'viewer']],
      ['media delete', ['editor', 'viewer']],
      ['content import', ['publisher', 'editor', 'sales']],
    ]
    for (const [name, roles] of denied) {
      for (const role of roles) {
        auth(role)
        await expect(handler(name)(event), `${name} as ${role}`).rejects.toMatchObject({ statusCode: 403 })
        expect(request.mock.calls.every(([, path]) => !String(path).includes('forge_content') && !String(path).includes('forge_media')), name).toBe(true)
        request.mockClear()
      }
    }
  })
  it('limits personal-data requests to administrators, before any data is read', async () => {
    const privacy = protectedHandlers.filter(([name]) => name.startsWith('personal data'))
    expect(privacy).toHaveLength(3)
    body.mockResolvedValue({ email: 'person@example.test', ids: [draftId], confirm: 'ERASE' })
    for (const role of staffRoles.filter(role => role !== 'admin')) {
      auth(role)
      for (const [name, handler] of privacy) await expect(handler(event), `${role} ${name}`).rejects.toMatchObject({ statusCode: 403 })
    }
    expect(request.mock.calls.some(([, path]) => String(path).includes('person'))).toBe(false)
  })
  it('rejects wrong-role API requests', async () => {
    auth('hr')
    await expect(quoteList(event)).rejects.toMatchObject({ statusCode: 403 })
    await expect(staffDirectory(event)).rejects.toMatchObject({ statusCode: 403 })
    auth('viewer')
    await expect(requireForgeStaff(event, { area: 'quotes', action: 'update' })).rejects.toMatchObject({ statusCode: 403 })
  })
  it('denies HR records by tampered direct IDs before updates or document issuance', async () => {
    auth('sales')
    const handler = request.getMockImplementation()!
    request.mockImplementation(async (ev, path, options) => {
      if (path.startsWith('/rest/v1/forge_submissions?')) return [{ kind: 'career', documents: [] }]
      return handler(ev, path, options)
    })
    body.mockResolvedValue({ status: 'reviewing', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' })
    await expect(submissionPatch(event)).rejects.toMatchObject({ statusCode: 403 })
    await expect(submissionDownload(event)).rejects.toMatchObject({ statusCode: 403 })
    expect(request.mock.calls.some(([, , opt]) => opt?.method === 'PATCH' || opt?.method === 'POST' && opt?.body?.expiresIn)).toBe(false)
  })
})

describe('Actual draft/finalize and submission handlers (isolated simulated REST/storage)', () => {
  function fakeDraft(kind: 'career' | 'contact' = 'career', expired = false) {
    const row = { id: draftId, reference: 'FE-TEST', kind, state: 'draft', token_hash: hash, expires_at: new Date(Date.now()+(expired ? -1000 : 3600000)).toISOString(), documents: [{ id: factorId, name: 'test.pdf', path: draftId+'/test.pdf', sizeBytes: 625 }] }
    let files: { name: string; metadata: { size: number; mimetype: string } }[] = []
    let writes = 0
    request.mockImplementation(async (_ev, path, options) => {
      if (options?.method === 'PATCH') { writes++; row.state = 'submitted'; return [row] }
      if (path.startsWith('/storage/v1/object/list/')) return files
      if (path === '/storage/v1/object/forge-inquiry-documents' && options?.method === 'DELETE') { files = []; return undefined }
      if (path.startsWith('/rest/v1/forge_')) return [row]
      throw Error('Unexpected request: ' + path)
    })
    body.mockResolvedValue({ id: draftId, token })
    return { row, put: (size: number) => { files = [{ name: 'test.pdf', metadata: { size, mimetype: 'application/octet-stream' } }] }, writes: () => writes }
  }
  it.each(['quote', 'career'] as const)('rejects missing/wrong-sized uploads and finalizes %s exactly once on retry', async (kind) => {
    const fake = fakeDraft()
    const finalize = kind === 'quote' ? quoteFinalize : submissionFinalize
    await expect(finalize(event)).rejects.toMatchObject({ statusCode: 409 })
    fake.put(624)
    await expect(finalize(event)).rejects.toMatchObject({ statusCode: 409 })
    fake.put(625)
    await expect(finalize(event)).resolves.toEqual({ reference: 'FE-TEST' })
    await expect(finalize(event)).resolves.toEqual({ reference: 'FE-TEST' })
    expect(fake.writes()).toBe(1)
  })
  it.each(['quote', 'career'] as const)('rejects and deletes a %s upload whose content is not the declared type', async (kind) => {
    const fake = fakeDraft()
    fake.put(625)
    bytes.mockResolvedValueOnce(new TextEncoder().encode('<!doctype html><script>alert(1)</script>'))
    const finalize = kind === 'quote' ? quoteFinalize : submissionFinalize
    await expect(finalize(event)).rejects.toMatchObject({ statusCode: 422 })
    expect(request.mock.calls.some(([, path, opt]) => path === '/storage/v1/object/forge-inquiry-documents' && opt?.method === 'DELETE'
      && opt.body.prefixes.includes(draftId + '/test.pdf'))).toBe(true)
    expect(fake.writes()).toBe(0)
  })
  it('never submits a draft that expires between the expiry check and the write', async () => {
    const fake = fakeDraft()
    fake.put(625)
    const handler = request.getMockImplementation()!
    request.mockImplementation(async (ev, path, opt) => opt?.method === 'PATCH' ? [] : handler(ev, path, opt))
    await expect(quoteFinalize(event)).rejects.toMatchObject({ statusCode: 410 })
    expect(request.mock.calls.find(([, , opt]) => opt?.method === 'PATCH')?.[1]).toContain('expires_at=gt.now')
  })
  it('denies token guessing and expiration', async () => {
    fakeDraft('career', true)
    body.mockResolvedValue({ id: draftId, token: 'b'.repeat(64) })
    await expect(quoteFinalize(event)).rejects.toMatchObject({ statusCode: 404 })
    body.mockResolvedValue({ id: draftId, token })
    await expect(quoteFinalize(event)).rejects.toMatchObject({ statusCode: 410 })
  })
  it('creates a contact draft with hashed token, then finalizes without documents', async () => {
    body.mockResolvedValue({ kind: 'contact', locale: 'hu', acknowledged: true, payload: { name: 'Test Person', email: 'test@example.com', company: 'Test Company', message: 'A synthetic test message.' } })
    request.mockResolvedValue(undefined)
    const result = await contactCreate(event) as { id: string; token: string; uploads: unknown[] }
    expect(result.uploads).toEqual([])
    const inserted = request.mock.calls[0]?.[2].body
    expect(inserted.token_hash).toBe(createHash('sha256').update(result.token).digest('hex'))
    expect(inserted.token).toBeUndefined()
    const row = { ...inserted, state: 'draft' }
    request.mockImplementation(async () => [row])
    body.mockResolvedValue({ id: result.id, token: result.token })
    await expect(submissionFinalize(event)).resolves.toEqual({ reference: row.reference })
  })
  it('rejects stale staff edits (optimistic concurrency)', async () => {
    auth('hr')
    const handler = request.getMockImplementation()!
    request.mockImplementation(async (ev, path, opt) => {
      if (path.startsWith('/rest/v1/forge_submissions?')) return opt?.method === 'PATCH' ? [] : [{ kind: 'career' }]
      return handler(ev, path, opt)
    })
    body.mockResolvedValue({ status: 'screening', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' })
    await expect(submissionPatch(event)).rejects.toMatchObject({ statusCode: 409 })
    // Recruitment records accept only the recruitment pipeline, never contact statuses.
    body.mockResolvedValue({ status: 'replied', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' })
    await expect(submissionPatch(event)).rejects.toMatchObject({ statusCode: 400 })
  })
})
