/**
 * Adatvédelmi szempontból szűrt, PII-mentes eseménykövetési szabályok.
 * Kizárólag engedélyezőlistás (allow-list) metaadatok továbbíthatók; e-mail, név, telefonszám,
 * üzenetszöveg vagy fájlnév soha nem kerülhet analitikai eseménybe.
 */

export type ForgeAnalyticsEventName =
  | 'quote_started'
  | 'quote_step_completed'
  | 'quote_submitted'
  | 'contact_submitted'
  | 'career_application_submitted'
  | 'service_viewed'
  | 'project_viewed'
  | 'article_viewed'

export type AnalyticsScalar = string | number | boolean

const FORBIDDEN_PII_WORDS = new Set(['email', 'phone', 'tel', 'name', 'company', 'contact', 'message', 'notes', 'file', 'cv', 'token', 'secret', 'password', 'ip', 'address', 'location'])

/**
 * A key is refused when one of its camelCase words names personal data ("contactEmail",
 * "ip"), but not for a word that merely contains one ("description", "positionCode").
 * Yes/no flags such as "hasCv" only say whether something was attached, so they are kept
 * as long as their value really is a boolean.
 */
export function isForbiddenAnalyticsKey(key: string, value?: unknown): boolean {
  const words = key.split(/(?=[A-Z])|[_-]/).map(word => word.toLowerCase()).filter(Boolean)
  if (words[0] === 'has' && typeof value === 'boolean') return false
  return words.some(word => FORBIDDEN_PII_WORDS.has(word))
}

export const ALLOWED_EVENT_KEYS: Record<ForgeAnalyticsEventName, readonly string[]> = {
  quote_started: ['locale', 'preselectedService'],
  quote_step_completed: ['locale', 'step'],
  quote_submitted: ['locale', 'mode', 'projectType', 'serviceCount', 'budgetBand', 'hasDocuments'],
  contact_submitted: ['locale', 'mode'],
  career_application_submitted: ['locale', 'mode', 'positionCode', 'hasCv'],
  service_viewed: ['locale', 'serviceCode', 'slug'],
  project_viewed: ['locale', 'projectCode', 'slug', 'industry'],
  article_viewed: ['locale', 'articleCode', 'slug'],
}

/**
 * Csak a megengedett, skalár, PII-mentes kulcsokat tartja meg az analitikai eseményhez.
 */
export function sanitizeAnalyticsPayload(
  eventName: ForgeAnalyticsEventName,
  rawProps: Record<string, unknown> = {},
): Record<string, AnalyticsScalar> {
  const allowedKeys = ALLOWED_EVENT_KEYS[eventName]
  const sanitized: Record<string, AnalyticsScalar> = {}

  for (const key of allowedKeys) {
    const value = rawProps[key]
    if (isForbiddenAnalyticsKey(key, value)) continue
    if (value === undefined || value === null) continue

    if (typeof value === 'boolean') {
      sanitized[key] = value
    } else if (typeof value === 'number') {
      if (Number.isFinite(value)) sanitized[key] = value
    } else if (typeof value === 'string') {
      const trimmed = value.trim()
      // Elvetjük az üres, gyanúsan hosszú vagy e-mail jellegű (@) karakterláncokat
      if (!trimmed || trimmed.length > 64 || trimmed.includes('@')) continue
      sanitized[key] = trimmed
    }
  }

  return sanitized
}
