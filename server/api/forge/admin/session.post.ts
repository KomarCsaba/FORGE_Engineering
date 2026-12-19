import { staffLoginSchema } from '../../../../app/utils/inquirySchema'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { setForgeStaffCookie, verifyForgeStaff } from '../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const result = staffLoginSchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid credentials' })
  await takeForgeRateLimit(event, 'staff-login', 20)
  const session = await forgeRequest<{ access_token: string; expires_in: number }>(event,
    '/auth/v1/token?grant_type=password', {
      method: 'POST', body: result.data, publicKey: true, allowAuthError: true,
    })
  const staff = await verifyForgeStaff(event, session.access_token)
  setForgeStaffCookie(event, session.access_token, session.expires_in)
  return staff
})
