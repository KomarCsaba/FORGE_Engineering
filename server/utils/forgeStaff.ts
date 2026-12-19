import { createError, deleteCookie, getCookie, setCookie } from 'h3'
import type { H3Event } from 'h3'
import { forgeRequest } from './forgeSupabase'

const cookieName = 'forge_staff_session'
const cookiePath = '/api/forge/admin'

export interface ForgeStaff {
  id: string
  email: string
}

export async function verifyForgeStaff(event: H3Event, token: string): Promise<ForgeStaff> {
  const user = await forgeRequest<ForgeStaff>(event, '/auth/v1/user', {
    publicKey: true,
    authToken: token,
    allowAuthError: true,
  })
  const rows = await forgeRequest<{ user_id: string }[]>(event,
    `/rest/v1/forge_staff?select=user_id&active=eq.true&user_id=eq.${encodeURIComponent(user.id)}&limit=1`)
  if (rows.length !== 1) throw createError({ statusCode: 403, statusMessage: 'Staff access required' })
  return { id: user.id, email: user.email }
}

export async function requireForgeStaff(event: H3Event) {
  const token = getCookie(event, cookieName)
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  return verifyForgeStaff(event, token)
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
