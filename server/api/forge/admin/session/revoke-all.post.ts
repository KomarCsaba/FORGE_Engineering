import { auditStaff, clearForgeStaffCookie, requireForgeStaff } from '../../../../utils/forgeStaff'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event)
  await forgeRequest(event, `/rest/v1/forge_staff_sessions?user_id=eq.${staff.id}&revoked_at=is.null`, { method: 'PATCH', body: { revoked_at: new Date().toISOString() } })
  await auditStaff(event, staff.id, 'sessions_revoked', 'staff', staff.id)
  try { await forgeRequest(event, '/auth/v1/logout?scope=global', { method: 'POST', publicKey: true, authToken: staff.token, allowAuthError: true }) }
  finally { clearForgeStaffCookie(event) }
  return { signedOut: true }
})
