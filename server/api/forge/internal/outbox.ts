import { createHash, timingSafeEqual } from 'node:crypto'
import { processOutbox } from '../../../utils/forgeOutbox'

/**
 * Email delivery worker, called by a scheduler (e.g. Vercel Schedules) with
 * `Authorization: Bearer <CRON_SECRET>`. Retries failed messages with backoff.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'POST'])
  const secret = process.env.CRON_SECRET || ''
  const header = getRequestHeader(event, 'authorization') || ''
  const digest = (value: string) => createHash('sha256').update(value).digest()
  if (secret.length < 32 || !timingSafeEqual(digest(header), digest(`Bearer ${secret}`))) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return processOutbox(event, { limit: 20 })
})
