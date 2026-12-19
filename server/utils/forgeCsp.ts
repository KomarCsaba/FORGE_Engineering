/**
 * Content Security Policies. Kept free of Nuxt/Nitro imports so nuxt.config.ts can use them.
 *
 * Every policy allows scripts, styles, fonts and images only from this site, no plugins, no
 * framing, and no form posts elsewhere. Uploads go straight to Supabase Storage on signed URLs,
 * so the public policy allows connections to Supabase only.
 */
const shared = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
]

export const publicContentSecurityPolicy = [
  ...shared,
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://*.supabase.co",
  "base-uri 'self'",
].join('; ')

/** Adds a nonce to every script tag Nuxt rendered (visitor-supplied text is escaped, so never matches). */
export function addScriptNonce(parts: string[], nonce: string) {
  return parts.map(part => part.replace(/<script(?![^>]*\snonce=)(?=[\s>])/g, `<script nonce="${nonce}"`))
}

/** Staff dashboard: inline scripts run only with this response's nonce. Media library uploads go to Supabase. */
export function adminContentSecurityPolicy(nonce: string) {
  return [
    ...shared,
    `script-src 'self' 'nonce-${nonce}'`,
    "connect-src 'self' https://*.supabase.co",
    "base-uri 'none'",
  ].join('; ')
}
