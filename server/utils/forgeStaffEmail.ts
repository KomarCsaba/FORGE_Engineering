import type { H3Event } from 'h3'

export function staffAuthRedirect(event: H3Event) {
  const config = useRuntimeConfig(event)
  if (String(config.staffEmailEnabled) !== 'true' || !config.staffAuthOrigin) throw createError({ statusCode: 503, statusMessage: 'Staff email is not configured' })
  let url: URL
  try { url = new URL(String(config.staffAuthOrigin)) } catch { throw createError({ statusCode: 503, statusMessage: 'Staff email is not configured' }) }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw createError({ statusCode: 503, statusMessage: 'Invalid staff email origin' })
  return `${url.origin}/forge-staff-auth`
}
