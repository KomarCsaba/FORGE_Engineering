import { z } from 'zod'
import type { StaffAuditEntry } from '../../../../app/types/staff'
import { forgeRequest } from '../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../utils/forgeStaff'

export default defineEventHandler(async event => {
  await requireForgeStaff(event, { admin: true })
  const parsed = z.object({ page: z.coerce.number().int().min(0).max(1000).default(0) }).safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid page' })
  const rows = await forgeRequest<StaffAuditEntry[]>(event, `/rest/v1/forge_staff_audit?select=id,actor_id,action,target_type,target_id,detail,created_at&order=created_at.desc,id.desc&limit=51&offset=${parsed.data.page * 50}`)
  return { records: rows.slice(0, 50), hasMore: rows.length > 50 }
})
