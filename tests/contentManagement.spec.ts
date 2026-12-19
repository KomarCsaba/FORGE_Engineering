import { describe, expect, it, vi, beforeAll } from 'vitest'
import { builtInContent } from '../app/content/builtIn'
import { ENGINEERING_COMPETENCIES } from '../app/content/engineering/competencies'
import { contentCollections, type ContentBundle } from '../app/types/cms'
import { canEditContent, canPublishContent, staffRoles } from '../app/types/staff'
import { contentFields, newContentItem, type ContentField } from '../app/utils/contentFields'
import { imageSrcPattern, validateContentBundle, validateContentItem } from '../app/utils/contentSchema'
import { inspectImage, mediaUploadSchema } from '../server/utils/forgeMedia'

const competencyIds = ENGINEERING_COMPETENCIES.map(c => c.id)
const clone = <T>(value: T): T => structuredClone(value)

describe('Content schemas', () => {
  it('accepts every item built into the site, and the bundle as a whole', () => {
    for (const collection of contentCollections) {
      for (const item of builtInContent[collection]) expect(validateContentItem(collection, item), `${collection}/${item.id}`).toEqual([])
    }
    expect(validateContentBundle(builtInContent, competencyIds)).toEqual([])
  })
  it('requires both languages and equal-length bilingual lists', () => {
    const service = clone(builtInContent.services[0]!)
    service.title.en = ''
    expect(validateContentItem('services', service).length).toBeGreaterThan(0)
    const other = clone(builtInContent.services[0]!)
    other.responsibilities.en = other.responsibilities.en.slice(1)
    expect(validateContentItem('services', other).length).toBeGreaterThan(0)
  })
  it('accepts only site images and library images as image addresses', () => {
    expect(imageSrcPattern.test('/images/projects/a.webp')).toBe(true)
    expect(imageSrcPattern.test('/media/4acff0ec-4b13-45cc-9797-a86aab7bf52e.webp')).toBe(true)
    for (const bad of ['https://evil.example/a.png', '//evil.example/a.png', '/media/../secret.png', 'javascript:alert(1)', '/images/a.html']) {
      expect(imageSrcPattern.test(bad), bad).toBe(false)
    }
  })
  it('finds broken links, duplicate addresses and unknown references across the site', () => {
    const bundle: ContentBundle = clone(builtInContent)
    bundle.projects[1]!.slug = bundle.projects[0]!.slug
    bundle.projects[0]!.serviceIds = ['no-such-service']
    bundle.services[0]!.relatedCompetencyIds = ['no-such-competency']
    const messages = validateContentBundle(bundle, competencyIds).map(issue => `${issue.collection}/${issue.id}: ${issue.message}`)
    expect(messages.some(m => /Address ".+" is also used/.test(m))).toBe(true)
    expect(messages.some(m => m.includes('no-such-service'))).toBe(true)
    expect(messages.some(m => m.includes('no-such-competency'))).toBe(true)
  })
})

describe('Dashboard editor fields', () => {
  /** Every field of the built-in content must be editable in the dashboard form. */
  function uncovered(value: unknown, fields: ContentField[], path: string): string[] {
    if (!value || typeof value !== 'object') return []
    const known = new Map(fields.map(field => [field.key, field]))
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
      const field = known.get(key)
      if (!field) return key === 'id' && path.split('.').length === 2 ? [] : [`${path}.${key}`]
      if (field.kind === 'group') return uncovered(child, field.fields, `${path}.${key}`)
      if (field.kind === 'list') return (child as unknown[]).flatMap((entry, i) => uncovered(entry, field.fields, `${path}.${key}[${i}]`))
      return []
    })
  }
  it('covers every field of every built-in item', () => {
    for (const collection of contentCollections) {
      for (const item of builtInContent[collection]) expect(uncovered(item, contentFields[collection], `${collection}.${item.id}`)).toEqual([])
    }
  })
  it('creates new items with every required field present', () => {
    for (const collection of contentCollections) {
      const item = newContentItem(collection, 'new-item')
      for (const field of contentFields[collection]) {
        if (!('optional' in field && field.optional)) expect(item, `${collection}.${field.key}`).toHaveProperty(field.key)
      }
    }
  })
})

describe('Content roles', () => {
  it('lets editors save drafts, and only publishers and administrators publish', () => {
    const edit = staffRoles.filter(canEditContent).sort()
    const publish = staffRoles.filter(canPublishContent).sort()
    expect(edit).toEqual(['admin', 'editor', 'publisher'])
    expect(publish).toEqual(['admin', 'publisher'])
  })
})

describe('Image checks', () => {
  const png = (w: number, h: number) => {
    const b = new Uint8Array(33)
    b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52])
    new DataView(b.buffer).setUint32(16, w); new DataView(b.buffer).setUint32(20, h)
    return b
  }
  const webp = (w: number, h: number) => {
    const b = new Uint8Array(30)
    b.set([...'RIFF'].map(c => c.charCodeAt(0)), 0); b.set([...'WEBPVP8X'].map(c => c.charCodeAt(0)), 8)
    const dv = new DataView(b.buffer)
    const put24 = (at: number, v: number) => { dv.setUint8(at, v & 255); dv.setUint8(at + 1, (v >> 8) & 255); dv.setUint8(at + 2, (v >> 16) & 255) }
    put24(24, w - 1); put24(27, h - 1)
    return b
  }
  const jpeg = (w: number, h: number) => new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, h >> 8, h & 255, w >> 8, w & 255, 3, 0, 0, 0])
  it('reads the type and size of PNG, WebP and JPEG images', () => {
    expect(inspectImage(png(1200, 800))).toEqual({ type: 'image/png', width: 1200, height: 800 })
    expect(inspectImage(webp(2400, 1600))).toEqual({ type: 'image/webp', width: 2400, height: 1600 })
    expect(inspectImage(jpeg(640, 480))).toEqual({ type: 'image/jpeg', width: 640, height: 480 })
  })
  it('rejects files that are not images, including disguised HTML and SVG', () => {
    const text = (s: string) => new TextEncoder().encode(s.padEnd(64, ' '))
    expect(inspectImage(text('<html><script>alert(1)</script>'))).toBeNull()
    expect(inspectImage(text('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull()
    expect(inspectImage(png(0, 10))).toBeNull()
    expect(inspectImage(new Uint8Array(4))).toBeNull()
  })
  it('requires alternative text in both languages and a credit for uploads', () => {
    const ok = { contentType: 'image/webp', bytes: 1000, alt: { hu: 'Csarnok', en: 'Hall' }, credit: 'FORGE' }
    expect(mediaUploadSchema.safeParse(ok).success).toBe(true)
    expect(mediaUploadSchema.safeParse({ ...ok, alt: { hu: 'Csarnok', en: ' ' } }).success).toBe(false)
    expect(mediaUploadSchema.safeParse({ ...ok, credit: '' }).success).toBe(false)
    expect(mediaUploadSchema.safeParse({ ...ok, contentType: 'image/svg+xml' }).success).toBe(false)
    expect(mediaUploadSchema.safeParse({ ...ok, bytes: 6 * 1024 * 1024 }).success).toBe(false)
  })
})

describe('Redirects for renamed pages', () => {
  const redirects = new Map([['/projects/old-hall', '/projects/new-hall']])
  let handler: (event: unknown) => Promise<unknown>
  const sendRedirect = vi.fn((_e: unknown, to: string, code: number) => ({ to, code }))
  let cms = true
  beforeAll(async () => {
    vi.stubGlobal('defineEventHandler', (fn: typeof handler) => fn)
    vi.stubGlobal('getRequestURL', (e: { url: string }) => new URL(e.url, 'https://site.test'))
    vi.stubGlobal('sendRedirect', sendRedirect)
    vi.doMock('../server/utils/forgeContent', () => ({ cmsEnabled: () => cms, contentRedirects: async () => redirects }))
    handler = (await import('../server/middleware/forge-redirects')).default as typeof handler
  })
  it('sends old addresses to the new one permanently, keeping the language and query', async () => {
    expect(await handler({ method: 'GET', url: '/en/projects/old-hall?preview=1' })).toEqual({ to: '/en/projects/new-hall?preview=1', code: 301 })
    expect(await handler({ method: 'GET', url: '/hu/projects/old-hall/' })).toEqual({ to: '/hu/projects/new-hall', code: 301 })
  })
  it('leaves other pages, other methods and a switched-off CMS alone', async () => {
    expect(await handler({ method: 'GET', url: '/en/projects/new-hall' })).toBeUndefined()
    expect(await handler({ method: 'POST', url: '/en/projects/old-hall' })).toBeUndefined()
    expect(await handler({ method: 'GET', url: '/en/admin' })).toBeUndefined()
    cms = false
    expect(await handler({ method: 'GET', url: '/en/projects/old-hall' })).toBeUndefined()
    cms = true
  })
})
