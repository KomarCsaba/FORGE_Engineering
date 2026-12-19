import { staffLoginSchema } from '../../../../app/utils/inquirySchema'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { auditStaff, inspectForgeStaff, publicStaff, setForgeStaffCookie } from '../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const result = staffLoginSchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid credentials' })
  await takeForgeRateLimit(event, 'staff-login', 20)
  const session = await forgeRequest<{ access_token: string; expires_in: number }>(event,
    '/auth/v1/token?grant_type=password', {
      method: 'POST', body: result.data, publicKey: true, allowAuthError: true,
    })
  const staff = await inspectForgeStaff(event, session.access_token, true)
  await auditStaff(event, staff.id, 'signed_in', 'session', staff.sessionId)
  setForgeStaffCookie(event, session.access_token, session.expires_in)
  return publicStaff(staff)
})
