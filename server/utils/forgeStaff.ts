import { createError, deleteCookie, getCookie, setCookie } from 'h3'
import type { H3Event } from 'h3'
import { z } from 'zod'
import { canAccessStaffArea, staffRoles, type StaffArea, type StaffAction, type StaffSession, type StaffFactor, type StaffRole } from '../../app/types/staff'
import { forgeRequest } from './forgeSupabase'

const cookieName = 'forge_staff_session'
const cookiePath = '/api/forge/admin'

const claimsSchema = z.object({ sub: z.string().uuid(), session_id: z.string().uuid(), exp: z.number(), aal: z.enum(['aal1', 'aal2']).optional() })
export interface ForgeStaff extends StaffSession { sessionId: string; token: string; expiresAt: number }
interface AuthUser { id: string; email: string; email_confirmed_at?: string; factors?: StaffFactor[] }

export async function inspectForgeStaff(event: H3Event, token: string, register = false): Promise<ForgeStaff> {
  // Auth validates the JWT signature and expiry before we use any claim.
  const user = await forgeRequest<AuthUser>(event, '/auth/v1/user', { publicKey: true, authToken: token, allowAuthError: true })
  let claims: z.infer<typeof claimsSchema>
  try { claims = claimsSchema.parse(JSON.parse(Buffer.from(token.split('.')[1] || '', 'base64url').toString('utf8'))) }
  catch { throw createError({ statusCode: 401, statusMessage: 'Invalid session' }) }
  if (claims.sub !== user.id || !user.email_confirmed_at || claims.exp <= Date.now() / 1000) throw createError({ statusCode: 401, statusMessage: 'Invalid session' })
  const rows = await forgeRequest<{ user_id: string; role: StaffRole }[]>(event, `/rest/v1/forge_staff?select=user_id,role&active=eq.true&user_id=eq.${user.id}&limit=1`)
  const role = z.enum(staffRoles).safeParse(rows[0]?.role)
  if (rows.length !== 1 || !role.success) throw createError({ statusCode: 403, statusMessage: 'Staff access required' })
  const valid = await forgeRequest<boolean>(event, '/rest/v1/rpc/forge_check_staff_session', {
    method: 'POST', body: { p_user: user.id, p_session: claims.session_id, p_register: register, p_expires: new Date(Math.min(claims.exp * 1000, Date.now() + 3600000)).toISOString() },
  })
  if (!valid) throw createError({ statusCode: 401, statusMessage: 'Session revoked or expired' })
  const factors = (user.factors || []).filter(factor => factor.factor_type === 'totp' && z.string().uuid().safeParse(factor.id).success).map(({ id, friendly_name, status, factor_type }) => ({ id, friendly_name, status, factor_type }))
  const mfaVerified = claims.aal === 'aal2' && factors.some(f => f.status === 'verified')
  return { id: user.id, email: user.email, role: role.data, sessionId: claims.session_id, token, expiresAt: claims.exp, mfaVerified, factors }
}

export function publicStaff(staff: ForgeStaff): StaffSession {
  const { id, email, role, mfaVerified, factors } = staff
  return { id, email, role, mfaVerified, factors }
}

export async function requireForgeStaff(event: H3Event, options: { pendingMfa?: boolean; admin?: boolean; area?: StaffArea; action?: StaffAction } = {}) {
  const token = getCookie(event, cookieName)
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  const staff = await inspectForgeStaff(event, token)
  if (!options.pendingMfa && !staff.mfaVerified) throw createError({ statusCode: 403, statusMessage: 'MFA required' })
  if (options.admin && staff.role !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Administrator required' })
  if (options.area) assertStaffArea(staff, options.area, options.action || 'read')
  return staff
}

export function assertStaffArea(staff: ForgeStaff, area: StaffArea, action: StaffAction) {
  if (!canAccessStaffArea(staff.role, area, action)) throw createError({ statusCode: 403, statusMessage: 'Permission denied' })
}

export function setForgeStaffCookie(event: H3Event, token: string, seconds: number) {
  setCookie(event, cookieName, token, {
    path: cookiePath,
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: 'strict',
    maxAge: Math.min(seconds, 3600),
  })
}

export function clearForgeStaffCookie(event: H3Event) {
  deleteCookie(event, cookieName, { path: cookiePath, httpOnly: true, secure: !import.meta.dev, sameSite: 'strict' })
}

export async function auditStaff(event: H3Event, actor: string, action: string, targetType: string, targetId: string | null = null, detail: Record<string, string | number | boolean> = {}) {
  await forgeRequest(event, '/rest/v1/forge_staff_audit', { method: 'POST', body: { actor_id: actor, action, target_type: targetType, target_id: targetId, detail } })
}
