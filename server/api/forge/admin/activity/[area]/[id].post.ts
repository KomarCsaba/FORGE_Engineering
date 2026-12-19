import { z } from 'zod'
import { activityEntrySchema } from '../../../../../../app/utils/leadSchema'
import { forgeRequest, requireSameOrigin } from '../../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../../utils/forgeStaff'
import { inboxAreas, requireAreaRecord, staffAreas } from '../../../../../utils/forgeInbox'

/** Appends a contact-history entry (call, email, meeting or note). Entries cannot be edited. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event)
  const area = z.enum(staffAreas).safeParse(getRouterParam(event, 'area'))
  if (!area.success) throw createError({ statusCode: 400, statusMessage: 'Invalid area' })
  assertStaffArea(staff, area.data, 'update')
  const input = activityEntrySchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid activity' })
  const record = await requireAreaRecord(event, area.data, getRouterParam(event, 'id'))
  await forgeRequest(event, '/rest/v1/forge_record_activity', {
    method: 'POST',
    body: { record_type: inboxAreas[area.data].recordType, record_id: record.id, actor_id: staff.id, kind: input.data.kind, body: input.data.body },
  })
  return { added: true }
})
