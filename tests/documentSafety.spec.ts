import { beforeEach, describe, expect, it, vi } from 'vitest'
import { H3Event } from 'h3'
import { contentMatchesExtension, isActiveContentType } from '../server/utils/forgeFiles'
import { cleanupExpiredDrafts, removeOrphanObjects, requireCronSecret } from '../server/utils/forgeMaintenance'
import { draftLimits, takeDraftLimits } from '../server/utils/forgeAbuse'
import { enforceApiLimits, maxApiBodyBytes } from '../server/middleware/forge-limits'

const { request, keyLimit } = vi.hoisted(() => ({ request: vi.fn(), keyLimit: vi.fn() }))
vi.mock('../server/utils/forgeSupabase', () => ({
  forgeRequest: request,
  takeForgeKeyLimit: keyLimit,
  forgeStorageBytes: vi.fn(),
  inquiryBucket: 'forge-inquiry-documents',
}))

const text = (value: string) => new TextEncoder().encode(value)
const bin = (...values: number[]) => new Uint8Array(values)
function zip(firstEntry: string) {
  const name = text(firstEntry)
  const header = new Uint8Array(30 + name.length)
  header.set([0x50, 0x4B, 0x03, 0x04])
  header[26] = name.length & 0xFF
  header[27] = name.length >> 8
  header.set(name, 30)
  return header
}

function makeEvent(method: string, url: string, headers: Record<string, string> = {}) {
  return new H3Event(new Request('https://forge.test' + url, { method, headers })) as H3Event & { res: { headers: Headers } }
}

beforeEach(() => vi.resetAllMocks())

describe('Upload content checks (magic bytes, not names or declared types)', () => {
  it.each([
    ['.pdf', text('%PDF-1.7\n%âãÏÓ')],
    ['.png', bin(0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0)],
    ['.jpg', bin(0xFF, 0xD8, 0xFF, 0xE0)],
    ['.docx', zip('[Content_Types].xml')],
    ['.xlsx', zip('xl/workbook.xml')],
    ['.dwg', text('AC1032\0\0\0')],
    ['.dxf', text('  0\r\nSECTION\r\n  2\r\nHEADER')],
    ['.dxf', text('AutoCAD Binary DXF\r\n\x1A\0')],
    ['.ifc', text('﻿ISO-10303-21;\nHEADER;')],
  ])('accepts a genuine %s file', (extension, bytes) => {
    expect(contentMatchesExtension(extension, bytes)).toBe(true)
  })

  it.each([
    ['HTML renamed to .pdf', '.pdf', text('<!doctype html><script>alert(1)</script>')],
    ['HTML wrapping a PDF header', '.pdf', text('<html><body>%PDF-1.7')],
    ['Windows executable renamed to .png', '.png', bin(0x4D, 0x5A, 0x90, 0)],
    ['SVG renamed to .jpg', '.jpg', text('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>')],
    ['a plain ZIP archive renamed to .docx', '.docx', zip('payload.exe')],
    ['a Word document renamed to .xlsx', '.xlsx', zip('word/document.xml')],
    ['a script renamed to .dxf', '.dxf', text('#!/bin/sh\nrm -rf /')],
    ['binary data renamed to .ifc', '.ifc', bin(0x49, 0x53, 0x4F, 0, 1, 2)],
    ['an empty file', '.pdf', new Uint8Array()],
    ['an extension that is not allowed', '.exe', bin(0x4D, 0x5A)],
  ])('rejects %s', (_label, extension, bytes) => {
    expect(contentMatchesExtension(extension, bytes)).toBe(false)
  })

  it('treats renderable stored types as unsafe and opaque binary as safe', () => {
    for (const type of ['text/html', 'image/svg+xml', 'application/xhtml+xml', 'text/xml', 'application/javascript', 'text/css']) {
      expect(isActiveContentType(type)).toBe(true)
    }
    for (const type of ['application/octet-stream', 'application/pdf', 'image/png', undefined]) expect(isActiveContentType(type)).toBe(false)
  })
})

describe('Expired-draft and orphan cleanup', () => {
  const cutoffPattern = /expires_at=lt\.[^&]+/

  it('deletes rows first with draft-only filters, then only the files of rows it deleted', async () => {
    request.mockImplementation(async (_event, path: string, options?: { method?: string }) => {
      if (options?.method === 'DELETE' && path.startsWith('/rest/v1/forge_inquiries')) {
        // One candidate was submitted in the meantime, so the guarded delete skips it.
        return [{ id: 'a', documents: [{ path: 'a/file.pdf' }] }]
      }
      if (options?.method === 'DELETE') return path.startsWith('/rest/v1/') ? [] : undefined
      if (path.startsWith('/rest/v1/forge_inquiries')) return [{ id: 'a' }, { id: 'b' }]
      return []
    })
    expect(await cleanupExpiredDrafts({} as H3Event)).toBe(1)
    const rowDelete = request.mock.calls.find(([, path, opt]) => opt?.method === 'DELETE' && path.startsWith('/rest/v1/forge_inquiries'))!
    expect(rowDelete[1]).toContain('state=eq.draft')
    expect(rowDelete[1]).toMatch(cutoffPattern)
    const storageDeletes = request.mock.calls.filter(([, path, opt]) => opt?.method === 'DELETE' && path.startsWith('/storage/'))
    expect(storageDeletes).toHaveLength(1)
    expect(storageDeletes[0]![2].body.prefixes).toEqual(['a/file.pdf'])
  })

  it('removes nothing from storage when no draft was deleted', async () => {
    request.mockImplementation(async (_event, path: string, options?: { method?: string }) =>
      options?.method === 'DELETE' ? [] : path.startsWith('/rest/v1/forge_inquiries') ? [{ id: 'a' }] : [])
    expect(await cleanupExpiredDrafts({} as H3Event)).toBe(0)
    expect(request.mock.calls.some(([, path]) => path.startsWith('/storage/'))).toBe(false)
  })

  it('deletes only the unreferenced objects the database reports', async () => {
    request.mockImplementation(async (_event, path: string) => path === '/rest/v1/rpc/forge_orphan_objects' ? ['x/old.pdf'] : undefined)
    expect(await removeOrphanObjects({} as H3Event)).toBe(1)
    expect(request.mock.calls[1]![2].body.prefixes).toEqual(['x/old.pdf'])
    request.mockResolvedValue([])
    expect(await removeOrphanObjects({} as H3Event)).toBe(0)
  })
})

describe('Scheduler authentication', () => {
  const secret = 's'.repeat(40)
  it('accepts only the exact bearer secret, and nothing when the secret is unset or short', () => {
    vi.stubEnv('CRON_SECRET', secret)
    expect(() => requireCronSecret(makeEvent('GET', '/api/forge/internal/maintenance', { authorization: `Bearer ${secret}` }))).not.toThrow()
    expect(() => requireCronSecret(makeEvent('GET', '/api/forge/internal/maintenance', { authorization: `Bearer ${secret}x` }))).toThrow()
    expect(() => requireCronSecret(makeEvent('GET', '/api/forge/internal/maintenance'))).toThrow()
    vi.stubEnv('CRON_SECRET', 'short')
    expect(() => requireCronSecret(makeEvent('GET', '/api/forge/internal/maintenance', { authorization: 'Bearer short' }))).toThrow()
    vi.unstubAllEnvs()
  })
})

describe('API request limits', () => {
  const json = { 'content-type': 'application/json' }
  it.each([
    ['an oversized body', { ...json, 'content-length': String(maxApiBodyBytes + 1) }, 413],
    ['an invalid length', { ...json, 'content-length': 'abc' }, 413],
    ['a chunked body without a length', { ...json, 'transfer-encoding': 'chunked' }, 411],
    ['a non-JSON body', { 'content-type': 'multipart/form-data; boundary=x', 'content-length': '100' }, 415],
  ])('refuses %s', (_label, headers, status) => {
    expect(() => enforceApiLimits(makeEvent('POST', '/api/forge/inquiries', headers))).toThrow(expect.objectContaining({ statusCode: status }))
  })

  it('allows normal JSON, empty bodies, reads and non-API pages, and sets safe headers', () => {
    const event = makeEvent('POST', '/api/forge/inquiries', { ...json, 'content-length': '2048' })
    enforceApiLimits(event)
    expect(event.res.headers.get('x-content-type-options')).toBe('nosniff')
    expect(event.res.headers.get('content-security-policy')).toContain("default-src 'none'")
    expect(() => enforceApiLimits(makeEvent('POST', '/api/forge/admin/session/revoke-all'))).not.toThrow()
    expect(() => enforceApiLimits(makeEvent('GET', '/api/forge/admin/summary'))).not.toThrow()
    expect(() => enforceApiLimits(makeEvent('POST', '/hu/contact', { 'content-length': String(maxApiBodyBytes * 2) }))).not.toThrow()
  })
})

describe('Duplicate and abuse caps on new drafts', () => {
  it('limits per sender address and site-wide, with a separate cap for drafts that upload files', async () => {
    await takeDraftLimits({} as H3Event, 'quote', 'Buyer@Example.com', true)
    expect(keyLimit.mock.calls.map(call => call.slice(1))).toEqual([
      ['email:quote', 'Buyer@Example.com', draftLimits.perEmail],
      ['drafts', null, draftLimits.siteDrafts],
      ['upload-drafts', null, draftLimits.siteUploadDrafts],
    ])
    keyLimit.mockClear()
    await takeDraftLimits({} as H3Event, 'contact', 'a@b.test', false)
    expect(keyLimit).toHaveBeenCalledTimes(2)
  })
})
