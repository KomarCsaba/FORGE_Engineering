import type { StaffDirectoryEntry } from '../../../../../app/types/staff'
import { forgeRequest } from '../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  await requireForgeStaff(event, { admin: true })
  return forgeRequest<StaffDirectoryEntry[]>(event, '/rest/v1/rpc/forge_staff_directory', { method: 'POST', body: {} })
})
