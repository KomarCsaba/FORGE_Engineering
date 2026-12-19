import { randomUUID } from 'node:crypto'
import { createError, type H3Event } from 'h3'
import { z } from 'zod'
import type { MediaItem } from '../../app/types/cms'
import { forgeRequest, forgeStorageBytes, mediaBucket, storagePath, storageSignedUrl } from './forgeSupabase'
import { logEvent } from './forgeLog'

export const mediaTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const
export type MediaType = keyof typeof mediaTypes
export const maxMediaBytes = 5 * 1024 * 1024
export const mediaPathPattern = /^[0-9a-f-]{36}\.(jpg|png|webp)$/
/** Enough of the file to find the image size (the dashboard re-encodes uploads, so headers are small). */
const headerBytes = 256 * 1024

export const mediaUploadSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  bytes: z.number().int().min(1).max(maxMediaBytes),
  alt: z.object({ hu: z.string().trim().min(1).max(300), en: z.string().trim().min(1).max(300) }),
  credit: z.string().trim().min(1).max(200),
})

const be16 = (b: Uint8Array, i: number) => (b[i]! << 8) | b[i + 1]!
const le16 = (b: Uint8Array, i: number) => b[i]! | (b[i + 1]! << 8)
const le24 = (b: Uint8Array, i: number) => b[i]! | (b[i + 1]! << 8) | (b[i + 2]! << 16)
const ascii = (b: Uint8Array, start: number, end: number) => String.fromCharCode(...b.subarray(start, end))

/** Identifies a JPEG, PNG or WebP by its content and reads its pixel size; null for anything else. */
export function inspectImage(bytes: Uint8Array): { type: MediaType; width: number; height: number } | null {
  if (bytes.length >= 24 && bytes[0] === 0x89 && ascii(bytes, 1, 4) === 'PNG' && ascii(bytes, 12, 16) === 'IHDR') {
    const width = (be16(bytes, 16) << 16) | be16(bytes, 18)
    const height = (be16(bytes, 20) << 16) | be16(bytes, 22)
    return width && height ? { type: 'image/png', width, height } : null
  }
  if (bytes.length >= 30 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') {
    const chunk = ascii(bytes, 12, 16)
    if (chunk === 'VP8 ' && bytes[23] === 0x9D && bytes[24] === 0x01 && bytes[25] === 0x2A) {
      return { type: 'image/webp', width: le16(bytes, 26) & 0x3FFF, height: le16(bytes, 28) & 0x3FFF }
    }
    if (chunk === 'VP8L' && bytes[20] === 0x2F) {
      const [b1, b2, b3, b4] = [bytes[21]!, bytes[22]!, bytes[23]!, bytes[24]!]
      return { type: 'image/webp', width: 1 + (((b2 & 0x3F) << 8) | b1), height: 1 + (((b4 & 0x0F) << 10) | (b3 << 2) | ((b2 & 0xC0) >> 6)) }
    }
    if (chunk === 'VP8X') return { type: 'image/webp', width: 1 + le24(bytes, 24), height: 1 + le24(bytes, 27) }
    return null
  }
  if (bytes.length >= 4 && bytes[0] === 0xFF && bytes[1] === 0xD8) {
    let i = 2
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xFF) return null
      const marker = bytes[i + 1]!
      if (marker === 0xFF) { i++; continue }
      if (marker === 0xD8 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) { i += 2; continue }
      // Start-of-frame markers carry the size (C4, C8 and CC are other tables).
      if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker)) {
        const height = be16(bytes, i + 5)
        const width = be16(bytes, i + 7)
        return width && height ? { type: 'image/jpeg', width, height } : null
      }
      i += 2 + be16(bytes, i + 2)
    }
  }
  return null
}

type MediaRow = { id: string; path: string; content_type: MediaType; bytes: number; width: number | null; height: number | null; alt: { hu: string; en: string }; credit: string; state: string; created_at: string }
const mediaSelect = 'id,path,content_type,bytes,width,height,alt,credit,state,created_at'

export const toMediaItem = (row: MediaRow): MediaItem => ({
  id: row.id, path: row.path, url: `/media/${row.path}`, contentType: row.content_type, bytes: row.bytes,
  width: row.width ?? 0, height: row.height ?? 0, alt: row.alt, credit: row.credit, createdAt: row.created_at,
})

export async function listMedia(event: H3Event): Promise<MediaItem[]> {
  const rows = await forgeRequest<MediaRow[]>(event, `/rest/v1/forge_media?select=${mediaSelect}&state=eq.ready&order=created_at.desc&limit=500`)
  return rows.map(toMediaItem)
}

/** Records the planned file and returns a one-time upload address that cannot overwrite anything. */
export async function startMediaUpload(event: H3Event, actor: string, input: z.infer<typeof mediaUploadSchema>) {
  const id = randomUUID()
  const path = `${id}.${mediaTypes[input.contentType]}`
  await forgeRequest(event, '/rest/v1/forge_media', {
    method: 'POST',
    body: { id, path, content_type: input.contentType, bytes: input.bytes, alt: input.alt, credit: input.credit, created_by: actor },
  })
  const signed = await forgeRequest<{ url: string }>(event, `/storage/v1/object/upload/sign/${mediaBucket}/${storagePath(path)}`,
    { method: 'POST', body: {}, headers: { 'x-upsert': 'false' } })
  return { id, uploadUrl: storageSignedUrl(event, signed.url).toString() }
}

async function removeMedia(event: H3Event, id: string, path: string) {
  await forgeRequest(event, `/storage/v1/object/${mediaBucket}`, { method: 'DELETE', body: { prefixes: [path] } })
  await forgeRequest(event, `/rest/v1/forge_media?id=eq.${id}&state=eq.pending`, { method: 'DELETE' })
}

/**
 * Releases an upload to the library only when the stored file has the declared size and type
 * and really is that kind of image. Anything else is deleted.
 */
export async function finishMediaUpload(event: H3Event, id: string): Promise<MediaItem> {
  const rows = await forgeRequest<MediaRow[]>(event, `/rest/v1/forge_media?select=${mediaSelect}&id=eq.${id}&state=eq.pending&limit=1`)
  const row = rows[0]
  if (!row || !mediaPathPattern.test(row.path)) throw createError({ statusCode: 404, statusMessage: 'Upload not found' })
  const objects = await forgeRequest<{ name: string; metadata?: { size?: number | string; mimetype?: string } }[]>(event,
    `/storage/v1/object/list/${mediaBucket}`, { method: 'POST', body: { prefix: '', search: row.path, limit: 2, offset: 0 } })
  const object = objects.find(item => item.name === row.path)
  if (!object || Number(object.metadata?.size) !== row.bytes) throw createError({ statusCode: 409, statusMessage: 'Upload has not completed' })
  const image = inspectImage(await forgeStorageBytes(event, row.path, headerBytes, mediaBucket))
  if (!image || image.type !== row.content_type || object.metadata?.mimetype !== row.content_type || image.width > 10000 || image.height > 10000) {
    logEvent(event, 'warn', 'upload_rejected', { files: 1, types: row.content_type })
    await removeMedia(event, row.id, row.path)
    throw createError({ statusCode: 422, statusMessage: 'File is not a valid image of the declared type' })
  }
  const updated = await forgeRequest<MediaRow[]>(event, `/rest/v1/forge_media?id=eq.${id}&state=eq.pending`, {
    method: 'PATCH', body: { state: 'ready', width: image.width, height: image.height }, headers: { Prefer: 'return=representation' },
  })
  if (!updated[0]) throw createError({ statusCode: 409, statusMessage: 'Upload already processed' })
  return toMediaItem(updated[0])
}

export async function deleteMedia(event: H3Event, actor: string, id: string) {
  const path = await forgeRequest<string | null>(event, '/rest/v1/rpc/forge_media_delete', {
    method: 'POST', body: { p_actor: actor, p_id: id },
    errors: { '55000': { statusCode: 409, statusMessage: 'Image is used by content' }, '42501': { statusCode: 403, statusMessage: 'Permission denied' } },
  })
  if (!path) throw createError({ statusCode: 404, statusMessage: 'Image not found' })
  await forgeRequest(event, `/storage/v1/object/${mediaBucket}`, { method: 'DELETE', body: { prefixes: [path] } })
}

/** Uploads started but never finished (older than a day) are removed by the daily maintenance run. */
export async function removeAbandonedMedia(event: H3Event) {
  const stale = await forgeRequest<{ id: string; path: string }[]>(event,
    `/rest/v1/forge_media?select=id,path&state=eq.pending&created_at=lt.${new Date(Date.now() - 86400000).toISOString()}&limit=100`)
  for (const row of stale) await removeMedia(event, row.id, row.path)
  return stale.length
}
