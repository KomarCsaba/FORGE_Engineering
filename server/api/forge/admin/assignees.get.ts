import { z } from 'zod'
import { assertStaffArea, requireForgeStaff } from '../../../utils/forgeStaff'
import { areaAssignees, staffAreas } from '../../../utils/forgeInbox'

/** Staff who can be made responsible for records of an inbox the caller can read. */
export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event)
  const area = z.enum(staffAreas).safeParse(getQuery(event).area)
  if (!area.success) throw createError({ statusCode: 400, statusMessage: 'Invalid area' })
  assertStaffArea(staff, area.data, 'read')
  return areaAssignees(event, area.data)
})
