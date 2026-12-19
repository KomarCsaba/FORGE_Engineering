import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { H3Event } from 'h3'
import { addScriptNonce, adminContentSecurityPolicy, publicContentSecurityPolicy } from '../server/utils/forgeCsp'
import { personErasureSchema, personLookupSchema } from '../app/utils/privacySchema'
import { erasePerson, personExport } from '../server/utils/forgePrivacy'

const { request } = vi.hoisted(() => ({ request: vi.fn() }))
vi.mock('../server/utils/forgeSupabase', () => ({ forgeRequest: request, takeForgeRateLimit: vi.fn() }))
vi.mock('../server/utils/forgeStaff', () => ({ requireForgeStaff: vi.fn() }))
beforeEach(() => vi.resetAllMocks())

const directive = (policy: string, name: string) => policy.split('; ').find(part => part.startsWith(name + ' '))

describe('Content Security Policies', () => {
  it('lets the staff dashboard run only nonce-bearing inline scripts', () => {
    const policy = adminContentSecurityPolicy('abc123')
    expect(directive(policy, 'script-src')).toBe("script-src 'self' 'nonce-abc123'")
    expect(policy).not.toContain('unsafe-eval')
    expect(directive(policy, 'connect-src')).toBe("connect-src 'self' https://*.supabase.co")
  })
  it('allows no third-party scripts, framing, plugins or form targets anywhere', () => {
    for (const policy of [publicContentSecurityPolicy, adminContentSecurityPolicy('n')]) {
      expect(directive(policy, 'script-src')).not.toMatch(/https?:|\*/)
      expect(policy).toContain("frame-ancestors 'none'")
      expect(policy).toContain("object-src 'none'")
      expect(policy).toContain("form-action 'self'")
      expect(policy).not.toContain('unsafe-eval')
    }
    // Public pages may only connect to the site and to Supabase Storage for uploads.
    expect(directive(publicContentSecurityPolicy, 'connect-src')).toBe("connect-src 'self' https://*.supabase.co")
  })
  it('adds the nonce to real script tags only, never twice and never to escaped text', () => {
    const [head, body] = addScriptNonce([
      '<script type="importmap">{}</script><script>window.__NUXT__={}</script><script nonce="x">a</script>',
      '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p><scripts-like-tag>',
    ], 'N')
    expect(head).toBe('<script nonce="N" type="importmap">{}</script><script nonce="N">window.__NUXT__={}</script><script nonce="x">a</script>')
    expect(body).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p><scripts-like-tag>')
  })
})

describe('Cross-site request protection', () => {
  it('checks the request origin in every route that changes data', () => {
    const root = fileURLToPath(new URL('../server/', import.meta.url))
    const mutating = readdirSync(join(root, 'api'), { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(post|patch|put|delete)\.ts$/.test(entry.name))
      .map(entry => join(entry.parentPath, entry.name))
    expect(mutating.length).toBeGreaterThan(20)
    const missing = mutating.filter(file => !/requireSameOrigin\(event\)/.test(readFileSync(file, 'utf8')))
    expect(missing).toEqual([])
  })
})

describe('Personal-data requests', () => {
  const id = '4acff0ec-4b13-45cc-9797-a86aab7bf52e'
  it('normalises the email and requires a typed confirmation and a reviewed list to erase', () => {
    expect(personLookupSchema.parse({ email: ' Person@Example.COM ' }).email).toBe('person@example.com')
    expect(personErasureSchema.safeParse({ email: 'a@b.test', ids: [id], confirm: 'ERASE' }).success).toBe(true)
    expect(personErasureSchema.safeParse({ email: 'a@b.test', ids: [id], confirm: 'erase' }).success).toBe(false)
    expect(personErasureSchema.safeParse({ email: 'a@b.test', ids: [], confirm: 'ERASE' }).success).toBe(false)
    expect(personErasureSchema.safeParse({ email: 'a@b.test', ids: ['not-a-uuid'], confirm: 'ERASE' }).success).toBe(false)
  })
  it('erases in the database first, then deletes the returned files', async () => {
    request.mockResolvedValueOnce({ references: ['FE-1'], paths: [`${id}/a.pdf`] }).mockResolvedValueOnce(undefined)
    await expect(erasePerson({} as H3Event, 'admin', 'a@b.test', [id])).resolves.toEqual({ references: ['FE-1'], pendingFiles: 0 })
    expect(request.mock.calls[0]![1]).toBe('/rest/v1/rpc/forge_erase_person')
    expect(request.mock.calls[0]![2].body).toEqual({ p_actor: 'admin', p_email: 'a@b.test', p_ids: [id] })
    expect(request.mock.calls[1]![2]).toMatchObject({ method: 'DELETE', body: { prefixes: [`${id}/a.pdf`] } })
  })
  it('reports files left for the daily cleanup if storage deletion fails, and refuses an empty erasure', async () => {
    request.mockResolvedValueOnce({ references: ['FE-1'], paths: ['x/a.pdf', 'x/b.pdf'] }).mockRejectedValueOnce(new Error('storage down'))
    await expect(erasePerson({} as H3Event, 'admin', 'a@b.test', [id])).resolves.toEqual({ references: ['FE-1'], pendingFiles: 2 })
    request.mockResolvedValueOnce(null)
    await expect(erasePerson({} as H3Event, 'admin', 'a@b.test', [id])).rejects.toMatchObject({ statusCode: 400 })
  })
  it('exports records and contact history without internal storage paths', async () => {
    request.mockImplementation(async (_event, path: string) => {
      if (path === '/rest/v1/rpc/forge_person_records') return [{ record_type: 'inquiry', id }]
      if (path.startsWith('/rest/v1/forge_inquiries')) return [{ id, reference: 'FE-1', documents: [{ id: 'd', name: 'plan.pdf', sizeBytes: 10, path: `${id}/d.pdf` }] }]
      if (path.startsWith('/rest/v1/forge_record_activity')) return [{ record_id: id, kind: 'call', body: 'Called back' }]
      throw new Error('unexpected ' + path)
    })
    const result = await personExport({} as H3Event, 'a@b.test')
    expect(result.inquiries[0]!.documents).toEqual([{ name: 'plan.pdf', sizeBytes: 10 }])
    expect(JSON.stringify(result)).not.toContain('/d.pdf')
    expect(result.contactHistory).toHaveLength(1)
    expect(result.submissions).toEqual([])
  })
})
