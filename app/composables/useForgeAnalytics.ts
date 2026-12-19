import { track } from '@vercel/analytics'
import { sanitizeAnalyticsPayload } from '~/utils/analytics'
import type { ForgeAnalyticsEventName } from '~/utils/analytics'

/**
 * Sütimentes, PII-mentes konverziós és érdeklődési eseménykövetés.
 * Helyi/nem-Vercel környezetben vagy hibás külső szkript esetén sem blokkolja a felhasználói folyamatot.
 */
export function useForgeAnalytics() {
  function isTrackingAllowed(): boolean {
    if (!import.meta.client || typeof navigator === 'undefined') return false
    if (navigator.doNotTrack === '1') return false
    return true
  }

  function trackEvent(eventName: ForgeAnalyticsEventName, rawProps: Record<string, unknown> = {}): boolean {
    if (!isTrackingAllowed()) return false

    const payload = sanitizeAnalyticsPayload(eventName, rawProps)
    try {
      track(eventName, payload)
      return true
    } catch {
      // Hálózati blokkolás vagy tartalomszűrő esetén némán folytatjuk
      return false
    }
  }

  return {
    trackEvent,
  }
}
