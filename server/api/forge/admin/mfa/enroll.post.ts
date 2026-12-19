import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { auditStaff, requireForgeStaff } from '../../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { pendingMfa: true })
  if (!staff.mfaVerified && staff.factors.some(f => f.status === 'verified')) throw createError({ statusCode: 403, statusMessage: 'Verify existing authenticator first' })
  await takeForgeRateLimit(event, 'mfa-enroll', 8)
  // Recover from an interrupted enrollment without removing verified factors.
  for (const factor of staff.factors.filter(f => f.status === 'unverified')) {
    await forgeRequest(event, `/auth/v1/factors/${factor.id}`, { method: 'DELETE', publicKey: true, authToken: staff.token, allowAuthError: true })
  }
  const result = await forgeRequest<{ id: string; totp: { secret: string; uri: string } }>(event, '/auth/v1/factors', {
    method: 'POST', publicKey: true, authToken: staff.token, body: { factor_type: 'totp', friendly_name: `FORGE Authenticator ${Date.now()}`, issuer: 'FORGE Engineering' }, allowAuthError: true,
  })
  await auditStaff(event, staff.id, 'mfa_enrollment_started', 'staff', staff.id)
  // Return the manual authenticator setup key only to the authenticated user.
  // Never log, store, or send this value to an external QR-code service.
  return { factorId: result.id, secret: result.totp.secret }
})
