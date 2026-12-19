import { randomBytes } from 'node:crypto'
import { getRequestURL, setResponseHeader } from 'h3'
import { addScriptNonce, adminContentSecurityPolicy } from '../utils/forgeCsp'

const adminPage = /^\/(hu|en)\/admin\/?$/

/**
 * The staff dashboard shows untrusted submission data, so it gets a strict policy: inline
 * scripts run only with a fresh per-request nonce. Production only (Vite dev uses inline HMR).
 */
export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev) return
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    if (!adminPage.test(getRequestURL(event).pathname)) return
    const nonce = randomBytes(18).toString('base64')
    html.head = addScriptNonce(html.head, nonce)
    html.bodyPrepend = addScriptNonce(html.bodyPrepend, nonce)
    html.body = addScriptNonce(html.body, nonce)
    html.bodyAppend = addScriptNonce(html.bodyAppend, nonce)
    setResponseHeader(event, 'Content-Security-Policy', adminContentSecurityPolicy(nonce))
  })
})
