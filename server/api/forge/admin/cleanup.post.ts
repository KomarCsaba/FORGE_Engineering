import { auditStaff, requireForgeStaff } from '../../../utils/forgeStaff'
import { requireSameOrigin } from '../../../utils/forgeSupabase'
import { cleanupExpiredDrafts, removeOrphanObjects } from '../../../utils/forgeMaintenance'

/** Manual run of the same cleanup the scheduled maintenance job performs. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { admin: true })
  const removed = await cleanupExpiredDrafts(event)
  const orphans = await removeOrphanObjects(event)
  await auditStaff(event, staff.id, 'draft_cleanup', 'drafts', null, { removed, orphans })
  return { removed }
})
