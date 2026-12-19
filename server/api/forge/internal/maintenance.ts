import { cleanupExpiredDrafts, removeOrphanObjects, requireCronSecret } from '../../../utils/forgeMaintenance'
import { cmsEnabled } from '../../../utils/forgeContent'
import { removeAbandonedMedia } from '../../../utils/forgeMedia'
import { logEvent } from '../../../utils/forgeLog'

/**
 * Daily housekeeping, called by the scheduler with `Authorization: Bearer <CRON_SECRET>`:
 * removes expired drafts with their uploads, unreferenced stored objects and, with the CMS on,
 * image uploads that were started but never finished. Safe to run repeatedly or concurrently.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'POST'])
  requireCronSecret(event)
  const drafts = await cleanupExpiredDrafts(event)
  const orphans = await removeOrphanObjects(event)
  const media = cmsEnabled(event) ? await removeAbandonedMedia(event) : 0
  logEvent(event, 'info', 'maintenance_run', { drafts, orphans, media })
  return { drafts, orphans, media }
})
