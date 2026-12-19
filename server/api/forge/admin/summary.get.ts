import { canAccessStaffArea } from '../../../../app/types/staff'
import type { EmailOutboxSummary, InboxAreaSummary, InboxSummary } from '../../../../app/types/leads'
import { forgeRequest } from '../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../utils/forgeStaff'
import { staffAreas } from '../../../utils/forgeInbox'
import { emailDeliveryEnabled } from '../../../utils/forgeOutbox'

/** Aggregate workload counts for the inboxes the caller can read. Contains no personal data. */
export default defineEventHandler(async (event): Promise<InboxSummary> => {
  const staff = await requireForgeStaff(event)
  const summary: InboxSummary = { areas: {}, emailEnabled: emailDeliveryEnabled(event) }
  await Promise.all(staffAreas.filter(area => canAccessStaffArea(staff.role, area, 'read')).map(async (area) => {
    summary.areas[area] = await forgeRequest<InboxAreaSummary>(event, '/rest/v1/rpc/forge_inbox_summary', { method: 'POST', body: { p_area: area } })
  }))
  if (staff.role === 'admin') {
    summary.email = await forgeRequest<EmailOutboxSummary>(event, '/rest/v1/rpc/forge_inbox_summary', { method: 'POST', body: { p_area: 'email' } })
  }
  return summary
})
