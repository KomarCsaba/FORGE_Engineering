import { z } from 'zod'
import type { StaffDirectoryEntry } from '../../../../../app/types/staff'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { staffAuthRedirect } from '../../../../utils/forgeStaffEmail'

export default defineEventHandler(async event => {
  requireSameOrigin(event)
  const parsed = z.object({ email: z.string().trim().email().max(254).transform(v => v.toLowerCase()) }).safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid email' })
  const redirect = staffAuthRedirect(event)
  await takeForgeRateLimit(event, 'staff-recovery', 5)
  const directory = await forgeRequest<StaffDirectoryEntry[]>(event, '/rest/v1/rpc/forge_staff_directory', { method: 'POST', body: {} })
  if (directory.some(row => row.active && row.confirmed && row.email.toLowerCase() === parsed.data.email)) {
    // Do not distinguish eligible from unknown emails in the public response.
    try { await forgeRequest(event, `/auth/v1/recover?redirect_to=${encodeURIComponent(redirect)}`, { method: 'POST', publicKey: true, body: { email: parsed.data.email } }) }
    catch { /* Delivery configuration and provider logs are checked by an administrator. */ }
  }
  return { accepted: true }
})
