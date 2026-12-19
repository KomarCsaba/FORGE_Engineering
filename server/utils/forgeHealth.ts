import type { H3Event } from 'h3'
import { forgeBackend, forgeRequest } from './forgeSupabase'

export type HealthState = 'ok' | 'failing' | 'not_configured'
export interface HealthReport { status: 'ok' | 'degraded'; database: HealthState; checkedAt: string }

const cacheMs = 30_000
let cached: { at: number; report: HealthReport } | undefined

/**
 * Public health check. Reveals only up/down states, never data or configuration details.
 * Cached briefly so repeated calls cannot load the database.
 */
export async function checkHealth(event: H3Event, now = Date.now()): Promise<HealthReport> {
  if (cached && now - cached.at < cacheMs) return cached.report
  let database: HealthState = 'ok'
  try {
    forgeBackend(event)
  } catch {
    database = 'not_configured'
  }
  if (database === 'ok') {
    try {
      await forgeRequest(event, '/rest/v1/forge_rate_limits?select=bucket&limit=1')
    } catch {
      database = 'failing'
    }
  }
  const report: HealthReport = { status: database === 'failing' ? 'degraded' : 'ok', database, checkedAt: new Date(now).toISOString() }
  cached = { at: now, report }
  return report
}

export function resetHealthCache() { cached = undefined }
