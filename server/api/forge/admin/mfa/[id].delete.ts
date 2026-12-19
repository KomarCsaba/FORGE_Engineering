import { z } from 'zod'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'
import { auditStaff, publicStaff, requireForgeStaff, inspectForgeStaff } from '../../../../utils/forgeStaff'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event)
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success || !staff.factors.some(f => f.id === id.data)) throw createError({ statusCode: 404, statusMessage: 'Factor not found' })
  // Keep at least one verified device. Add another before replacing a device.
  if (!staff.factors.some(f => f.id !== id.data && f.status === 'verified')) throw createError({ statusCode: 409, statusMessage: 'Add a replacement authenticator first' })
  await forgeRequest(event, `/auth/v1/factors/${id.data}`, { method: 'DELETE', authToken: staff.token, publicKey: true, allowAuthError: true })
  await auditStaff(event, staff.id, 'mfa_factor_removed', 'staff', staff.id)
  return publicStaff(await inspectForgeStaff(event, staff.token))
})
