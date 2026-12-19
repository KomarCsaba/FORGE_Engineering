import { clearForgeStaffCookie } from '../../../utils/forgeStaff'
import { requireSameOrigin } from '../../../utils/forgeSupabase'

export default defineEventHandler((event) => {
  requireSameOrigin(event)
  clearForgeStaffCookie(event)
  return { signedOut: true }
})
