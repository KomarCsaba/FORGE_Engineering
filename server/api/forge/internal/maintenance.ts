import { cleanupExpiredDrafts, removeOrphanObjects, requireCronSecret } from '../../../utils/forgeMaintenance'

/**
 * Daily housekeeping, called by the scheduler with `Authorization: Bearer <CRON_SECRET>`:
 * removes expired drafts with their uploads, then unreferenced stored objects.
 * Safe to run repeatedly or concurrently.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'POST'])
  requireCronSecret(event)
  const drafts = await cleanupExpiredDrafts(event)
  const orphans = await removeOrphanObjects(event)
  return { drafts, orphans }
})
