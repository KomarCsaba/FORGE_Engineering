import { z } from 'zod'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { auditStaff, inspectForgeStaff, publicStaff, requireForgeStaff, setForgeStaffCookie } from '../../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { pendingMfa: true })
  const input = z.object({ factorId: z.string().uuid(), code: z.string().regex(/^\d{6}$/) }).safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid factor or code' })
  await takeForgeRateLimit(event, 'mfa-verify', 20)
  const { factorId, code } = input.data
  const challenge = await forgeRequest<{ id: string }>(event, `/auth/v1/factors/${factorId}/challenge`, { method: 'POST', body: {}, publicKey: true, authToken: staff.token, allowAuthError: true })
  const result = await forgeRequest<{ access_token: string; expires_in: number }>(event, `/auth/v1/factors/${factorId}/verify`, { method: 'POST', body: { challenge_id: challenge.id, code }, publicKey: true, authToken: staff.token, allowAuthError: true })
  const verified = await inspectForgeStaff(event, result.access_token, true)
  if (verified.id !== staff.id || !verified.mfaVerified) throw createError({ statusCode: 403, statusMessage: 'MFA verification failed' })
  if (verified.sessionId !== staff.sessionId) await forgeRequest(event, `/rest/v1/forge_staff_sessions?session_id=eq.${staff.sessionId}&user_id=eq.${staff.id}`, { method: 'PATCH', body: { revoked_at: new Date().toISOString() } })
  await auditStaff(event, staff.id, 'mfa_verified', 'session', verified.sessionId)
  setForgeStaffCookie(event, result.access_token, result.expires_in)
  return publicStaff(verified)
})
