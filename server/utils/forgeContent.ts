import { createError, type H3Event } from 'h3'
import { builtInContent } from '../../app/content/builtIn'
import { ENGINEERING_COMPETENCIES } from '../../app/content/engineering/competencies'
import { contentCollections, type ContentBundle, type ContentCollection, type ContentListEntry, type ContentRecord } from '../../app/types/cms'
import { canEditContent, canPublishContent } from '../../app/types/staff'
import { contentTitle, validateContentBundle, validateContentItem } from '../../app/utils/contentSchema'
import { forgeRequest, takeForgeRateLimit } from './forgeSupabase'
import { requireForgeStaff, type ForgeStaff } from './forgeStaff'
import { logEvent } from './forgeLog'

/** Published content is cached per server instance; other instances pick up changes within this time. */
export const contentCacheMs = 30_000
const cache = new Map<string, { at: number; value: unknown }>()

export function cmsEnabled(event: H3Event) {
  return String(useRuntimeConfig(event).public.cmsEnabled) === 'true'
}

export function invalidateContentCache() {
  cache.clear()
}

/** Database errors raised by the content functions, as HTTP errors the dashboard can explain. */
export const contentErrors = {
  '40001': { statusCode: 409, statusMessage: 'Content changed by someone else' },
  '42501': { statusCode: 403, statusMessage: 'Permission denied' },
  '55000': { statusCode: 409, statusMessage: 'Not allowed in the current state' },
  '23505': { statusCode: 409, statusMessage: 'Address already in use' },
}

async function cached<T>(event: H3Event, key: string, load: () => Promise<T>, now = Date.now()): Promise<T> {
  const hit = cache.get(key)
  if (hit && now - hit.at < contentCacheMs) return hit.value as T
  try {
    const value = await load()
    cache.set(key, { at: now, value })
    return value
  } catch (error) {
    // A short database outage keeps serving the last good copy instead of failing every page.
    if (hit) {
      logEvent(event, 'warn', 'content_stale', { key })
      return hit.value as T
    }
    throw error
  }
}

export function assertCollection(value: unknown): ContentCollection {
  if (!contentCollections.includes(value as ContentCollection)) throw createError({ statusCode: 404, statusMessage: 'Unknown content type' })
  return value as ContentCollection
}

/** What visitors see: the published items in display order, or the built-in content when the CMS is off. */
export async function publishedCollection<C extends ContentCollection>(event: H3Event, collection: C): Promise<ContentBundle[C]> {
  if (!cmsEnabled(event)) return builtInContent[collection]
  return await cached(event, `published:${collection}`, async () => {
    const rows = await forgeRequest<{ published: ContentBundle[C][number] }[]>(event,
      `/rest/v1/forge_content?select=published&collection=eq.${collection}&published=not.is.null&order=position.asc,id.asc`)
    return rows.map(row => row.published) as ContentBundle[C]
  })
}

/** Drafts of every item (published or not), for staff previews. Never cached. */
export async function draftCollection<C extends ContentCollection>(event: H3Event, collection: C): Promise<ContentBundle[C]> {
  const rows = await forgeRequest<{ draft: ContentBundle[C][number] }[]>(event,
    `/rest/v1/forge_content?select=draft&collection=eq.${collection}&order=position.asc,id.asc`)
  return rows.map(row => row.draft) as ContentBundle[C]
}

/** Old page addresses (without locale) and where they moved. */
export async function contentRedirects(event: H3Event): Promise<Map<string, string>> {
  if (!cmsEnabled(event)) return new Map()
  return await cached(event, 'redirects', async () => {
    const rows = await forgeRequest<{ from_path: string; to_path: string }[]>(event, '/rest/v1/forge_content_redirects?select=from_path,to_path&limit=5000')
    return new Map(rows.map(row => [row.from_path, row.to_path]))
  })
}

export async function requireContentStaff(event: H3Event, options: { publish?: boolean; admin?: boolean } = {}): Promise<ForgeStaff> {
  const staff = await requireForgeStaff(event)
  if (!cmsEnabled(event)) throw createError({ statusCode: 503, statusMessage: 'Content management is not enabled' })
  const allowed = options.admin ? staff.role === 'admin' : options.publish ? canPublishContent(staff.role) : canEditContent(staff.role)
  if (!allowed) throw createError({ statusCode: 403, statusMessage: 'Permission denied' })
  return staff
}

/** Hourly change limit per staff member, so a stuck script cannot flood the history. */
export async function takeContentLimit(event: H3Event, staff: ForgeStaff) {
  await takeForgeRateLimit(event, `content:${staff.id}`, 600)
}

type Row = { collection: ContentCollection; id: string; position: number; version: number; published_version: number | null; updated_at: string; published_at: string | null; draft: Record<string, unknown>; published: Record<string, unknown> | null }
const rowSelect = 'collection,id,position,version,published_version,updated_at,published_at,draft,published'

function toEntry(row: Row): ContentListEntry {
  return {
    collection: row.collection, id: row.id, title: contentTitle(row.collection, row.draft),
    slug: typeof row.draft.slug === 'string' ? row.draft.slug : null,
    position: row.position, version: row.version, publishedVersion: row.published_version,
    updatedAt: row.updated_at, publishedAt: row.published_at,
  }
}

export async function listContent(event: H3Event, collection: ContentCollection): Promise<ContentListEntry[]> {
  const rows = await forgeRequest<Row[]>(event, `/rest/v1/forge_content?select=${rowSelect}&collection=eq.${collection}&order=position.asc,id.asc`)
  return rows.map(toEntry)
}

export async function getContent(event: H3Event, collection: ContentCollection, id: string): Promise<ContentRecord<Record<string, unknown>>> {
  const rows = await forgeRequest<Row[]>(event, `/rest/v1/forge_content?select=${rowSelect}&collection=eq.${collection}&id=eq.${encodeURIComponent(id)}&limit=1`)
  if (!rows[0]) throw createError({ statusCode: 404, statusMessage: 'Content not found' })
  return { ...toEntry(rows[0]), draft: rows[0].draft, published: rows[0].published }
}

/** Shape check on save; the item's id must match its address. */
export function checkDraft(collection: ContentCollection, id: string, data: unknown) {
  const issues = validateContentItem(collection, data)
  if ((data as { id?: unknown })?.id !== id) issues.unshift('id: must match the item being edited')
  if (issues.length) throw createError({ statusCode: 422, statusMessage: 'Content is not valid', data: { issues } })
}

/**
 * Before publishing, the whole site as it would look afterwards must hold together: every
 * link from this item (and to it) must point at something visitors can see.
 */
async function livePublishedBundle(event: H3Event) {
  const bundle = {} as Record<ContentCollection, { id: string }[]>
  await Promise.all(contentCollections.map(async (name) => {
    const rows = await forgeRequest<{ published: { id: string } }[]>(event,
      `/rest/v1/forge_content?select=published&collection=eq.${name}&published=not.is.null`)
    bundle[name] = rows.map(row => row.published)
  }))
  return bundle
}

const linkIssues = (bundle: Record<ContentCollection, { id: string }[]>, collection: ContentCollection, id: string) =>
  validateContentBundle(bundle as unknown as ContentBundle, ENGINEERING_COMPETENCIES.map(item => item.id))
    .filter(issue => (issue.collection === collection && issue.id === id) || issue.message.includes(`"${id}"`))

export async function checkPublishable(event: H3Event, collection: ContentCollection, id: string, draft: Record<string, unknown>) {
  checkDraft(collection, id, draft)
  const bundle = await livePublishedBundle(event)
  bundle[collection] = [...bundle[collection].filter(item => item.id !== id), draft as { id: string }]
  const issues = linkIssues(bundle, collection, id)
  if (issues.length) throw createError({ statusCode: 422, statusMessage: 'Content cannot be published yet', data: { issues: issues.map(issue => `${issue.collection}/${issue.id}: ${issue.message}`) } })
}

/** Published items that would be left with a broken link if this item were taken off the site. */
export async function publishedReferences(event: H3Event, collection: ContentCollection, id: string) {
  const bundle = await livePublishedBundle(event)
  bundle[collection] = bundle[collection].filter(item => item.id !== id)
  return linkIssues(bundle, collection, id).filter(issue => issue.message.includes(`"${id}"`)).map(issue => `${issue.collection}/${issue.id}: ${issue.message}`)
}

export async function contentRpc<T>(event: H3Event, fn: string, body: Record<string, unknown>) {
  const result = await forgeRequest<T>(event, `/rest/v1/rpc/${fn}`, { method: 'POST', body, errors: contentErrors })
  invalidateContentCache()
  return result
}

/** Items of the built-in content, ready for the one-time import. */
export function builtInImportItems() {
  return contentCollections.flatMap(collection =>
    (builtInContent[collection] as { id: string }[]).map((data, position) => ({ collection, id: data.id, position: position * 10, data })))
}
