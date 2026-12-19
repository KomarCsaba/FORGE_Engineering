import { contentRedirects, cmsEnabled } from '../utils/forgeContent'

/**
 * Permanent redirects for pages whose address changed when their slug was edited, e.g.
 * /en/projects/old-name → /en/projects/new-name. Only page requests are checked.
 */
export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  if (!cmsEnabled(event)) return
  const url = getRequestURL(event)
  const match = /^\/(hu|en)(\/(?:projects|services|insights)\/[a-z0-9-]{1,120})\/?$/.exec(url.pathname)
  if (!match) return
  const target = (await contentRedirects(event).catch(() => new Map<string, string>())).get(match[2]!)
  if (target) return sendRedirect(event, `/${match[1]}${target}${url.search}`, 301)
})
