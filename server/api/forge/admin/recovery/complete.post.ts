import { z } from 'zod'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { auditStaff, clearForgeStaffCookie } from '../../../../utils/forgeStaff'
import { staffAuthRedirect } from '../../../../utils/forgeStaffEmail'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  staffAuthRedirect(event)
  await takeForgeRateLimit(event, 'staff-recovery-complete', 8)
  const parsed = z.object({ token: z.string().min(40).max(8192), password: z.string().min(12).max(256) }).safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid recovery credentials' })
  const { token, password } = parsed.data
  const user = await forgeRequest<{ id: string; email_confirmed_at?: string }>(event, '/auth/v1/user', { publicKey: true, authToken: token, allowAuthError: true })
  const claimsSchema = z.object({ sub: z.string().uuid(), session_id: z.string().uuid(), exp: z.number(), amr: z.array(z.object({ method: z.string(), timestamp: z.number() })) })
  let claims: z.infer<typeof claimsSchema>
  try { claims = claimsSchema.parse(JSON.parse(Buffer.from(token.split('.')[1] || '', 'base64url').toString('utf8'))) }
  catch { throw createError({ statusCode: 401, statusMessage: 'Invalid recovery session' }) }
  const now = Math.floor(Date.now() / 1000)
  if (user.id !== claims.sub || !user.email_confirmed_at || claims.exp <= now || !claims.amr.some(m => m.method === 'otp' && m.timestamp >= now - 900 && m.timestamp <= now + 60)) throw createError({ statusCode: 401, statusMessage: 'Recovery link expired' })
  const accepted = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_claim_staff_recovery', { method: 'POST', body: { p_user: user.id, p_session: claims.session_id } })
  if (!accepted) throw createError({ statusCode: 403, statusMessage: 'Recovery not allowed or already used' })
  await forgeRequest(event, '/auth/v1/user', { method: 'PUT', body: { password }, publicKey: true, authToken: token, allowAuthError: true })
  await forgeRequest(event, `/rest/v1/forge_staff_sessions?user_id=eq.${user.id}&revoked_at=is.null`, { method: 'PATCH', body: { revoked_at: new Date().toISOString() } })
  await auditStaff(event, user.id, 'password_changed', 'staff', user.id)
  try { await forgeRequest(event, '/auth/v1/logout?scope=global', { method: 'POST', publicKey: true, authToken: token, allowAuthError: true }) } catch { /* App sessions are already revoked. */ }
  clearForgeStaffCookie(event)
  return { updated: true }
})
