import { forgeBackend, mediaBucket } from '../../utils/forgeSupabase'
import { cmsEnabled } from '../../utils/forgeContent'
import { mediaPathPattern } from '../../utils/forgeMedia'

/**
 * Serves media library images from this site's own address, so pages, image optimization and
 * the content security policy need no third-party origin. File names never change, so the
 * CDN may cache them for a year.
 */
export default defineEventHandler(async (event) => {
  const path = String(getRouterParam(event, 'path') ?? '')
  if (!cmsEnabled(event) || !mediaPathPattern.test(path)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const upstream = await fetch(`${forgeBackend(event).url}/storage/v1/object/public/${mediaBucket}/${path}`, { signal: AbortSignal.timeout(15000), redirect: 'error' })
    .catch(() => null)
  const type = upstream?.headers.get('content-type') ?? ''
  if (!upstream?.ok || !/^image\/(jpeg|png|webp)$/.test(type)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setResponseHeaders(event, {
    'Content-Type': type,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  })
  return new Uint8Array(await upstream.arrayBuffer())
})
