import { z } from 'zod'
import { staffRoles } from '../../../../../app/types/staff'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../utils/forgeStaff'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { admin: true })
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const input = z.object({ role: z.enum(staffRoles), active: z.boolean() }).safeParse(await readBody(event))
  if (!id.success || !input.success || id.data === staff.id) throw createError({ statusCode: 400, statusMessage: 'Invalid staff change' })
  const changed = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_change_staff', { method: 'POST', body: { p_actor: staff.id, p_target: id.data, p_role: input.data.role, p_active: input.data.active } })
  if (!changed) throw createError({ statusCode: 409, statusMessage: 'Staff change denied' })
  return { updated: true }
})
