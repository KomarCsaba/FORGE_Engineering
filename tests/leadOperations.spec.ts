import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createError, type H3Event } from 'h3'
import type { StaffRole } from '../app/types/staff'
import { inboxQuerySchema } from '../app/utils/leadSchema'
import { submissionUpdateSchema } from '../app/utils/submissionSchema'
import { emptyInboxFilters, fromLocalDateTimeInput, inboxFilterQuery, isOverdue, toLocalDateTimeInput } from '../app/types/leads'
import { inboxQuery } from '../server/utils/forgeInbox'
import { csvCell, exportRows, toCsv } from '../server/utils/forgeExport'
import { renderEmail } from '../server/utils/forgeEmailTemplates'
import { classifySendError, processOutbox, retryDelaySeconds, type OutgoingEmail } from '../server/utils/forgeOutbox'

const { request, cookie, body, params, query, config } = vi.hoisted(() => ({
  request: vi.fn(), cookie: vi.fn(), body: vi.fn(), params: vi.fn(), query: vi.fn(), config: vi.fn(),
}))
vi.mock('h3', async importOriginal => ({ ...await importOriginal<typeof import('h3')>(), getCookie: cookie }))
vi.mock('../server/utils/forgeSupabase', () => ({
  forgeRequest: request,
  requireSameOrigin: vi.fn(),
  takeForgeRateLimit: vi.fn(),
  inquiryBucket: 'forge-inquiry-documents',
  storagePath: (path: string) => path,
  storageSignedUrl: (_: H3Event, path: string) => new URL('https://synthetic.example' + path),
}))

const event = {} as H3Event
const userId = 'c523d33d-551d-46b0-a251-48ecc2ef8511'
const otherId = '0f7f5d0e-2a5b-4c5e-9f39-6b3f7f1d1a10'
const hrId = '5b0d1f8e-7c3a-4f0e-8d6b-2e9c4a1b3c5d'
const sessionId = 'ee1a746b-4d02-42f3-935a-449d377dfafa'
const recordId = '4acff0ec-4b13-45cc-9797-a86aab7bf52e'
const token = () => 'synthetic.' + Buffer.from(JSON.stringify({ sub: userId, session_id: sessionId, exp: Math.floor(Date.now() / 1000) + 3600, aal: 'aal2' })).toString('base64url') + '.signature'
const directory = [
  { user_id: userId, email: 'me@example.test', role: 'admin', active: true, confirmed: true, notify: false, created_at: '2026-01-01' },
  { user_id: otherId, email: 'sales@example.test', role: 'sales', active: true, confirmed: true, notify: true, created_at: '2026-01-01' },
  { user_id: hrId, email: 'hr@example.test', role: 'hr', active: true, confirmed: true, notify: false, created_at: '2026-01-01' },
]

/** Simulated Auth + REST backend for a signed-in, MFA-verified staff member. */
function auth(role: StaffRole, routes: (path: string, options?: { method?: string; body?: unknown }) => unknown = () => undefined) {
  cookie.mockReturnValue(token())
  request.mockImplementation(async (_event, path: string, options) => {
    if (path === '/auth/v1/user') return { id: userId, email: 'me@example.test', email_confirmed_at: '2026-01-01', factors: [{ id: sessionId, status: 'verified', factor_type: 'totp' }] }
    if (path.startsWith('/rest/v1/forge_staff?')) return [{ user_id: userId, role }]
    if (path === '/rest/v1/rpc/forge_check_staff_session') return true
    if (path === '/rest/v1/rpc/forge_staff_directory') return directory
    const result = routes(path, options)
    if (result === undefined) throw Error('Unexpected request: ' + path)
    return result
  })
}
const calls = (fragment: string) => request.mock.calls.filter(([, path]) => String(path).includes(fragment))

type Handler = (event: H3Event) => Promise<unknown>
const handlers: Record<string, Handler> = {}
beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', (handler: Handler) => handler)
  vi.stubGlobal('createError', createError)
  vi.stubGlobal('readBody', body)
  vi.stubGlobal('getRouterParam', (_: H3Event, name: string) => params()[name])
  vi.stubGlobal('getQuery', query)
  vi.stubGlobal('setResponseHeaders', vi.fn())
  vi.stubGlobal('useRuntimeConfig', config)
  handlers.export = (await import('../server/api/forge/admin/export.get')).default as Handler
  handlers.quotePatch = (await import('../server/api/forge/admin/inquiries/[id].patch')).default as Handler
  handlers.submissionPatch = (await import('../server/api/forge/admin/submissions/[id].patch')).default as Handler
  handlers.activityGet = (await import('../server/api/forge/admin/activity/[area]/[id].get')).default as Handler
  handlers.activityPost = (await import('../server/api/forge/admin/activity/[area]/[id].post')).default as Handler
  handlers.summary = (await import('../server/api/forge/admin/summary.get')).default as Handler
  handlers.assignees = (await import('../server/api/forge/admin/assignees.get')).default as Handler
  handlers.notify = (await import('../server/api/forge/admin/staff/[id]/notifications.post')).default as Handler
})
beforeEach(() => {
  vi.resetAllMocks()
  config.mockReturnValue({ emailEnabled: 'true', public: { siteUrl: 'https://forge.example.test', inquiriesEnabled: true } })
  query.mockReturnValue({})
  params.mockReturnValue({ id: recordId, area: 'quotes' })
})

describe('Inbox search and filters', () => {
  it('accepts safe search text and treats blank parameters as absent', () => {
    expect(inboxQuerySchema.parse({ q: 'Kovács Kft.', status: '', from: '' })).toMatchObject({ q: 'Kovács Kft.', page: 0 })
    expect(inboxQuerySchema.parse({ q: 'anna+test@example.com' }).q).toBe('anna+test@example.com')
    for (const q of ['a,b', 'x)', 'name.eq.1),(id', '"quoted"', '*', 'a'.repeat(81)]) expect(inboxQuerySchema.safeParse({ q }).success, q).toBe(false)
    expect(inboxQuerySchema.safeParse({ from: '2026-12-10', to: '2026-12-01' }).success).toBe(false)
    expect(inboxQuerySchema.safeParse({ assignee: 'someone' }).success).toBe(false)
  })
  it('builds a PostgREST query with search, ownership, dates and overdue follow-ups', () => {
    const filters = inboxQuerySchema.parse({ q: 'anna kovacs', priority: 'urgent', assignee: 'me', overdue: 'true', from: '2026-12-01', to: '2026-12-19' })
    const q = inboxQuery('quotes', filters, userId, { limit: 51, offset: 0 }, new Date('2026-12-19T12:00:00Z'))
    expect(q.get('state')).toBe('eq.submitted')
    expect(q.get('priority')).toBe('eq.urgent')
    expect(q.get('assignee_id')).toBe(`eq.${userId}`)
    expect(q.get('follow_up_at')).toBe('lt.2026-12-19T12:00:00.000Z')
    expect(q.getAll('status')).toEqual(['not.in.(won,lost)'])
    expect(q.getAll('submitted_at')).toEqual(['gte.2026-12-01T00:00:00Z', 'lt.2026-12-20T00:00:00.000Z'])
    expect(q.get('or')).toBe('(reference.ilike.*anna*kovacs*,payload->contact->>companyName.ilike.*anna*kovacs*,payload->contact->>contactName.ilike.*anna*kovacs*,payload->contact->>email.ilike.*anna*kovacs*,payload->>location.ilike.*anna*kovacs*)')
  })
  it('scopes contact and recruitment queries by kind and pipeline', () => {
    const career = inboxQuery('career', inboxQuerySchema.parse({ status: 'interview', assignee: 'unassigned' }), userId, { limit: 51, offset: 50 })
    expect(career.get('kind')).toBe('eq.career')
    expect(career.get('status')).toBe('eq.interview')
    expect(career.get('assignee_id')).toBe('is.null')
    expect(career.get('offset')).toBe('50')
    expect(() => inboxQuery('career', inboxQuerySchema.parse({ status: 'replied' }), userId, { limit: 1, offset: 0 })).toThrow()
    expect(() => inboxQuery('contact', inboxQuerySchema.parse({ status: 'interview' }), userId, { limit: 1, offset: 0 })).toThrow()
  })
  it('serialises client filters and evaluates overdue follow-ups', () => {
    expect(inboxFilterQuery({ ...emptyInboxFilters(), q: '  FE-2026 ', overdue: true })).toEqual({ q: 'FE-2026', overdue: 'true' })
    const now = Date.parse('2026-12-19T12:00:00Z')
    expect(isOverdue({ status: 'new', priority: 'normal', assignee_id: null, follow_up_at: '2026-12-18T09:00:00Z' }, ['won', 'lost'], now)).toBe(true)
    expect(isOverdue({ status: 'won', priority: 'normal', assignee_id: null, follow_up_at: '2026-12-18T09:00:00Z' }, ['won', 'lost'], now)).toBe(false)
    expect(isOverdue({ status: 'new', priority: 'normal', assignee_id: null, follow_up_at: null }, ['won', 'lost'], now)).toBe(false)
    const iso = fromLocalDateTimeInput(toLocalDateTimeInput('2026-12-20T08:30:00.000Z'))
    expect(iso).toBe('2026-12-20T08:30:00.000Z')
    expect(fromLocalDateTimeInput('')).toBeNull()
  })
  it('keeps workflow fields optional and validated in staff updates', () => {
    const base = { status: 'screening', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' }
    expect(submissionUpdateSchema.safeParse(base).success).toBe(true)
    expect(submissionUpdateSchema.safeParse({ ...base, priority: 'urgent', assignee_id: null, follow_up_at: '2026-12-20T09:00:00Z' }).success).toBe(true)
    expect(submissionUpdateSchema.safeParse({ ...base, priority: 'critical' }).success).toBe(false)
    expect(submissionUpdateSchema.safeParse({ ...base, assignee_id: 'nobody' }).success).toBe(false)
  })
})

describe('CSV export safeguards', () => {
  it('neutralises spreadsheet formulas and quotes every cell', () => {
    expect(csvCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"')
    for (const prefix of ['+', '-', '@', '\t']) expect(csvCell(`${prefix}1`).startsWith('"\'')).toBe(true)
    expect(csvCell(null)).toBe('""')
    expect(toCsv([['a', 'b']])).toBe('﻿"a","b"\r\n')
  })
  it('exports follow-up fields but never internal notes or free-text messages', () => {
    const record = { id: recordId, reference: 'FC-1', kind: 'contact', locale: 'en', status: 'new', priority: 'high', assignee_id: otherId, follow_up_at: null,
      payload: { name: 'Test Person', email: 't@example.test', company: 'Test Co', message: 'SECRET MESSAGE' }, documents: [], submitted_at: '2026-12-19', updated_at: '2026-12-19', staff_notes: 'SECRET NOTE' } as const
    const csv = toCsv(exportRows('contact', [record as never], [{ user_id: otherId, email: 'sales@example.test' }]))
    expect(csv).toContain('sales@example.test')
    expect(csv).not.toContain('SECRET')
  })
})

describe('Transactional email', () => {
  it('renders bilingual confirmations with the reference and non-binding wording', () => {
    const hu = renderEmail('submitter_confirmation', 'hu', 'inquiry', 'FE-2026-ABC', 'https://x/hu/admin')
    expect(hu.subject).toContain('FE-2026-ABC')
    expect(hu.text).toContain('nem minősül ajánlatnak')
    const en = renderEmail('submitter_confirmation', 'en', 'career', 'FA-2026-XYZ', 'https://x/en/admin')
    expect(en.text).toContain('Every decision is made by our staff')
  })
  it('keeps staff notifications free of submitted data and escapes HTML', () => {
    const mail = renderEmail('staff_notification', 'en', 'contact', 'FC-<b>', 'https://forge.example.test/en/admin?a=1&b=2')
    expect(mail.text).toContain('https://forge.example.test/en/admin')
    expect(mail.html).toContain('FC-&lt;b&gt;')
    expect(mail.html).toContain('a=1&amp;b=2')
    expect(mail.html).not.toContain('<b>')
  })
  it('classifies failures without keeping provider text', () => {
    expect(classifySendError({ responseCode: 550, response: '550 user@example.test unknown' })).toEqual({ code: 'smtp_550', permanent: true })
    expect(classifySendError({ responseCode: 421 })).toEqual({ code: 'smtp_421', permanent: false })
    expect(classifySendError({ code: 'ETIMEDOUT', message: 'x' })).toEqual({ code: 'etimedout', permanent: false })
    expect(classifySendError(new Error('anything'))).toEqual({ code: 'send_failed', permanent: false })
    expect([1, 2, 5, 9].map(retryDelaySeconds)).toEqual([120, 600, 21600, 21600])
  })
  it('delivers leased messages, retries transient failures and stops on permanent rejections', async () => {
    const rows = [
      { id: 'a', template: 'submitter_confirmation', locale: 'en', recipient: 'ok@example.test', record_type: 'inquiry', reference: 'FE-1', attempts: 1 },
      { id: 'b', template: 'staff_notification', locale: 'hu', recipient: 'slow@example.test', record_type: 'contact', reference: 'FC-1', attempts: 2 },
      { id: 'c', template: 'staff_notification', locale: 'en', recipient: 'gone@example.test', record_type: 'career', reference: 'FA-1', attempts: 1 },
    ]
    request.mockImplementation(async (_e, path: string, options: { body: { p_ok: boolean; p_max_attempts: number; p_attempt: number } }) => {
      if (path === '/rest/v1/rpc/forge_claim_outbox') return rows
      if (path === '/rest/v1/rpc/forge_complete_outbox') {
        const b = options.body
        return b.p_ok ? 'sent' : b.p_attempt >= b.p_max_attempts ? 'dead' : 'pending'
      }
      throw Error(path)
    })
    const sent: OutgoingEmail[] = []
    const send = async (message: OutgoingEmail) => {
      if (message.to.startsWith('slow')) throw Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })
      if (message.to.startsWith('gone')) throw Object.assign(new Error('550'), { responseCode: 550 })
      sent.push(message); return '<id@test>'
    }
    await expect(processOutbox(event, { send })).resolves.toEqual({ claimed: 3, sent: 1, retrying: 1, dead: 1 })
    expect(sent.map(m => m.to)).toEqual(['ok@example.test'])
    const completions = calls('forge_complete_outbox').map(([, , o]) => o.body)
    expect(completions[0]).toMatchObject({ p_id: 'a', p_ok: true, p_message_id: '<id@test>', p_attempt: 1 })
    expect(completions[1]).toMatchObject({ p_id: 'b', p_ok: false, p_error: 'etimedout', p_retry_seconds: 600, p_max_attempts: 6 })
    expect(completions[2]).toMatchObject({ p_id: 'c', p_ok: false, p_error: 'smtp_550', p_max_attempts: 1 })
    expect(JSON.stringify(completions)).not.toContain('@example.test')
  })
  it('does nothing while email delivery is switched off', async () => {
    config.mockReturnValue({ emailEnabled: false, public: {} })
    await expect(processOutbox(event, { send: vi.fn() })).resolves.toEqual({ claimed: 0, sent: 0, retrying: 0, dead: 0 })
    expect(request).not.toHaveBeenCalled()
  })
})

describe('Lead operation routes (simulated Auth/REST provider)', () => {
  const exportRow = { id: recordId, reference: 'FE-1', status: 'new', priority: 'normal', assignee_id: null, follow_up_at: null, submitted_at: '2026-12-19', payload: { contact: { companyName: 'Co', contactName: 'N', email: 'e@example.test', phone: '+36 1', role: 'r', notes: 'SECRET' }, projectType: 'other', location: 'Budapest', floorArea: 500, budgetBand: 'tier_1', services: ['design'] } }
  it('allows export only to roles with the export permission and audits the scope, not the data', async () => {
    for (const [role, area] of [['viewer', 'quotes'], ['engineering', 'quotes'], ['hr', 'quotes'], ['sales', 'career']] as const) {
      auth(role); query.mockReturnValue({ area })
      await expect(handlers.export!(event), `${role}/${area}`).rejects.toMatchObject({ statusCode: 403 })
    }
    auth('sales', path => path.startsWith('/rest/v1/forge_inquiries?') ? [exportRow] : path === '/rest/v1/forge_staff_audit' ? null : undefined)
    query.mockReturnValue({ area: 'quotes', q: 'Co' })
    const csv = await handlers.export!(event) as string
    expect(csv).toContain('"FE-1"')
    expect(csv).not.toContain('SECRET')
    const audit = calls('/rest/v1/forge_staff_audit')[0]![2].body
    expect(audit).toMatchObject({ action: 'records_exported', target_type: 'quotes', detail: { count: 1, filters: 'q' } })
    expect(JSON.stringify(audit)).not.toContain('e@example.test')
  })
  it('refuses oversized exports instead of truncating silently', async () => {
    auth('admin', path => path.startsWith('/rest/v1/forge_submissions?') ? Array.from({ length: 1001 }, () => exportRow) : undefined)
    query.mockReturnValue({ area: 'contact' })
    await expect(handlers.export!(event)).rejects.toMatchObject({ statusCode: 413 })
    expect(calls('forge_staff_audit')).toHaveLength(0)
  })
  it('only assigns records to active staff who can read that inbox', async () => {
    auth('sales', (path, o) => path.startsWith('/rest/v1/forge_inquiries?') && o?.method === 'PATCH' ? [{ id: recordId }] : undefined)
    body.mockResolvedValue({ status: 'reviewing', staff_notes: '', updated_at: '2026-12-19T13:00:00Z', assignee_id: hrId })
    await expect(handlers.quotePatch!(event)).rejects.toMatchObject({ statusCode: 400 })
    body.mockResolvedValue({ status: 'reviewing', staff_notes: '', updated_at: '2026-12-19T13:00:00Z', assignee_id: otherId, priority: 'high', follow_up_at: '2026-12-22T09:00:00Z' })
    await expect(handlers.quotePatch!(event)).resolves.toEqual({ id: recordId })
    const patch = calls('/rest/v1/forge_inquiries?').find(([, , o]) => o?.method === 'PATCH')![2].body
    expect(patch).toMatchObject({ assignee_id: otherId, priority: 'high', follow_up_at: '2026-12-22T09:00:00Z', updated_by: userId })
    // Absent workflow fields are left unchanged.
    request.mockClear()
    body.mockResolvedValue({ status: 'reviewing', staff_notes: '', updated_at: '2026-12-19T13:00:00Z' })
    await handlers.quotePatch!(event)
    expect(Object.keys(calls('/rest/v1/forge_inquiries?')[0]![2].body)).not.toContain('assignee_id')
  })
  it('protects contact history by role and by record area', async () => {
    auth('viewer', path => path.startsWith('/rest/v1/forge_inquiries?') ? [{ id: recordId }] : undefined)
    body.mockResolvedValue({ kind: 'call', body: 'Discussed scope.' })
    await expect(handlers.activityPost!(event)).rejects.toMatchObject({ statusCode: 403 })
    // A career record ID used through the contact inbox is not found.
    auth('sales', path => path.startsWith('/rest/v1/forge_submissions?') ? (path.includes('kind=eq.contact') ? [] : [{ id: recordId }]) : undefined)
    params.mockReturnValue({ id: recordId, area: 'contact' })
    await expect(handlers.activityPost!(event)).rejects.toMatchObject({ statusCode: 404 })
    params.mockReturnValue({ id: recordId, area: 'career' })
    await expect(handlers.activityGet!(event)).rejects.toMatchObject({ statusCode: 403 })
    expect(calls('forge_record_activity')).toHaveLength(0)
  })
  it('appends history entries and merges them with audited changes', async () => {
    auth('engineering', (path, o) => {
      if (path.startsWith('/rest/v1/forge_inquiries?')) return [{ id: recordId }]
      if (path === '/rest/v1/forge_record_activity' && o?.method === 'POST') return null
      if (path.startsWith('/rest/v1/forge_record_activity?')) return [{ id: 'a1', actor_id: otherId, kind: 'call', body: 'Called client.', created_at: '2026-12-19T10:00:00Z' }]
      if (path.startsWith('/rest/v1/forge_staff_audit?')) return [{ id: 'c1', actor_id: 'f00df00d-0000-4000-8000-000000000000', action: 'record_updated', detail: { status: 'reviewing' }, created_at: '2026-12-19T11:00:00Z' }]
      return undefined
    })
    body.mockResolvedValue({ kind: 'call', body: '  Called client.  ' })
    await expect(handlers.activityPost!(event)).resolves.toEqual({ added: true })
    expect(calls('/rest/v1/forge_record_activity')[0]![2].body).toEqual({ record_type: 'inquiry', record_id: recordId, actor_id: userId, kind: 'call', body: 'Called client.' })
    const history = await handlers.activityGet!(event) as { id: string; actor: string | null }[]
    expect(history.map(h => [h.id, h.actor])).toEqual([['c1', null], ['a1', 'sales@example.test']])
  })
  it('summarises only readable inboxes and shows email health to administrators', async () => {
    auth('hr', (path, o) => path === '/rest/v1/rpc/forge_inbox_summary' ? { open: (o?.body as { p_area: string }).p_area.length } : undefined)
    const hr = await handlers.summary!(event) as { areas: Record<string, unknown>; email?: unknown }
    expect(Object.keys(hr.areas)).toEqual(['career'])
    expect(hr.email).toBeUndefined()
    auth('admin', path => path === '/rest/v1/rpc/forge_inbox_summary' ? { open: 0 } : undefined)
    const admin = await handlers.summary!(event) as { areas: Record<string, unknown>; email?: unknown; emailEnabled: boolean }
    expect(Object.keys(admin.areas).sort()).toEqual(['career', 'contact', 'quotes'])
    expect(admin.email).toBeDefined()
    expect(admin.emailEnabled).toBe(true)
  })
  it('lists assignees per inbox and restricts notification settings to administrators', async () => {
    auth('sales'); query.mockReturnValue({ area: 'quotes' })
    await expect(handlers.assignees!(event)).resolves.toEqual([{ user_id: userId, email: 'me@example.test' }, { user_id: otherId, email: 'sales@example.test' }])
    query.mockReturnValue({ area: 'career' })
    await expect(handlers.assignees!(event)).rejects.toMatchObject({ statusCode: 403 })
    params.mockReturnValue({ id: otherId }); body.mockResolvedValue({ notify: true })
    await expect(handlers.notify!(event)).rejects.toMatchObject({ statusCode: 403 })
    auth('admin', path => path === '/rest/v1/rpc/forge_set_staff_notify' ? true : undefined)
    await expect(handlers.notify!(event)).resolves.toEqual({ updated: true })
    expect(calls('forge_set_staff_notify')[0]![2].body).toEqual({ p_actor: userId, p_target: otherId, p_notify: true })
  })
})
