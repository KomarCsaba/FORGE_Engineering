import { processOutbox } from '../../../utils/forgeOutbox'
import { requireCronSecret } from '../../../utils/forgeMaintenance'

/**
 * Email delivery worker, called by a scheduler (e.g. Vercel Schedules) with
 * `Authorization: Bearer <CRON_SECRET>`. Retries failed messages with backoff.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'POST'])
  requireCronSecret(event)
  return processOutbox(event, { limit: 20 })
})
