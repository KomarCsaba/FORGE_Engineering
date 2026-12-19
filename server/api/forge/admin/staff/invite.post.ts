import { z } from 'zod'
import { staffRoles, type StaffDirectoryEntry } from '../../../../../app/types/staff'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../utils/forgeStaff'
import { staffAuthRedirect } from '../../../../utils/forgeStaffEmail'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { admin: true })
  const input = z.object({ email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), role: z.enum(staffRoles) }).safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid invitation' })
  const redirect = staffAuthRedirect(event)
  await takeForgeRateLimit(event, 'staff-invite', 10)
  const existing = await forgeRequest<StaffDirectoryEntry[]>(event, '/rest/v1/rpc/forge_staff_directory', { method: 'POST', body: {} })
  if (existing.some(row => row.email.toLowerCase() === input.data.email)) throw createError({ statusCode: 409, statusMessage: 'Staff account already exists' })
  const user = await forgeRequest<{ id: string; email: string }>(event, `/auth/v1/invite?redirect_to=${encodeURIComponent(redirect)}`, { method: 'POST', body: { email: input.data.email } })
  if (!z.string().uuid().safeParse(user.id).success || user.email.toLowerCase() !== input.data.email) throw createError({ statusCode: 502, statusMessage: 'Invalid invitation response' })
  const added = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_add_staff', { method: 'POST', body: { p_actor: staff.id, p_target: user.id, p_role: input.data.role } })
  if (!added) throw createError({ statusCode: 409, statusMessage: 'Invitation requires administrator review' })
  return { invited: true }
})
