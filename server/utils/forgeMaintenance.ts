import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, getRequestHeader, type H3Event } from 'h3'
import type { InquiryDocument } from '../../app/types/inquiries'
import { forgeRequest, inquiryBucket } from './forgeSupabase'

/** Grace period after a draft's upload links expire, for uploads still in flight. */
export const draftGraceMs = 60 * 60 * 1000
const batch = 50

/** Scheduler authentication: `Authorization: Bearer <CRON_SECRET>`, compared in constant time. */
export function requireCronSecret(event: H3Event) {
  const secret = process.env.CRON_SECRET || ''
  const header = getRequestHeader(event, 'authorization') || ''
  const digest = (value: string) => createHash('sha256').update(value).digest()
  if (secret.length < 32 || !timingSafeEqual(digest(header), digest(`Bearer ${secret}`))) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
}

/**
 * Deletes expired, never-submitted drafts and their uploads. The row is deleted first, with
 * filters that only ever match an expired draft; files are removed only for rows this call
 * actually deleted, so a submitted record or its documents can never be touched.
 */
export async function cleanupExpiredDrafts(event: H3Event) {
  const cutoff = new Date(Date.now() - draftGraceMs).toISOString()
  let removed = 0
  for (const table of ['forge_inquiries', 'forge_submissions']) {
    const query = new URLSearchParams({ state: 'eq.draft', expires_at: `lt.${cutoff}`, select: 'id', limit: String(batch) })
    const candidates = await forgeRequest<{ id: string }[]>(event, `/rest/v1/${table}?${query}`)
    if (!candidates.length) continue
    const deleted = await forgeRequest<{ id: string; documents: InquiryDocument[] }[]>(event,
      `/rest/v1/${table}?id=in.(${candidates.map(row => row.id).join(',')})&state=eq.draft&expires_at=lt.${encodeURIComponent(cutoff)}&select=id,documents`,
      { method: 'DELETE', headers: { Prefer: 'return=representation' } })
    const paths = deleted.flatMap(row => row.documents.map(doc => doc.path))
    if (paths.length) await forgeRequest(event, `/storage/v1/object/${inquiryBucket}`, { method: 'DELETE', body: { prefixes: paths } })
    removed += deleted.length
  }
  return removed
}

/**
 * Removes stored objects that no inquiry or submission references (e.g. an upload that landed
 * after its draft was cleaned up). The database function only returns objects older than a day
 * whose path is not listed in any record's documents.
 */
export async function removeOrphanObjects(event: H3Event) {
  const names = await forgeRequest<string[] | null>(event, '/rest/v1/rpc/forge_orphan_objects', { method: 'POST', body: { p_limit: batch } }) ?? []
  if (names.length) await forgeRequest(event, `/storage/v1/object/${inquiryBucket}`, { method: 'DELETE', body: { prefixes: names } })
  return names.length
}
