import { auditStaff, clearForgeStaffCookie, requireForgeStaff } from '../../../utils/forgeStaff'
import { forgeRequest, requireSameOrigin } from '../../../utils/forgeSupabase'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  try {
    const staff = await requireForgeStaff(event, { pendingMfa: true })
    await forgeRequest(event, `/rest/v1/forge_staff_sessions?session_id=eq.${staff.sessionId}&user_id=eq.${staff.id}`, { method: 'PATCH', body: { revoked_at: new Date().toISOString() } })
    await auditStaff(event, staff.id, 'signed_out', 'session', staff.sessionId)
    await forgeRequest(event, '/auth/v1/logout?scope=local', { method: 'POST', publicKey: true, authToken: staff.token, allowAuthError: true })
  } catch (error) {
    if (![401, 403].includes((error as { statusCode?: number }).statusCode || 0)) throw error
  } finally { clearForgeStaffCookie(event) }
  return { signedOut: true }
})
