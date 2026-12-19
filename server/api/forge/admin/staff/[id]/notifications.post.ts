import { z } from 'zod'
import { forgeRequest, requireSameOrigin } from '../../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../../utils/forgeStaff'

/** Administrators choose which staff receive new-submission notification emails. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { admin: true })
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const input = z.object({ notify: z.boolean() }).safeParse(await readBody(event))
  if (!id.success || !input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid notification setting' })
  const changed = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_set_staff_notify', { method: 'POST', body: { p_actor: staff.id, p_target: id.data, p_notify: input.data.notify } })
  if (!changed) throw createError({ statusCode: 409, statusMessage: 'Notification change denied' })
  return { updated: true }
})
