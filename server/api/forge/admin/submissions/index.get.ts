import { z } from 'zod'
import { submissionKinds, submissionStatuses, type SubmissionRecord } from '../../../../../app/types/submissions'
import { forgeRequest } from '../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../utils/forgeStaff'
import { submissionSelect } from '../../../../utils/forgeSubmissions'

export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event)
  const parsed = z.object({ kind: z.enum(submissionKinds), status: z.enum(submissionStatuses).optional(), page: z.coerce.number().int().min(0).max(1000).default(0) }).safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid filter' })
  const { kind, status, page } = parsed.data
  assertStaffArea(staff, kind, 'read')
  const query = new URLSearchParams({ select: submissionSelect, kind: `eq.${kind}`, state: 'eq.submitted', order: 'submitted_at.desc,id.desc', limit: '51', offset: String(page * 50) })
  if (status) query.set('status', `eq.${status}`)
  const rows = await forgeRequest<SubmissionRecord[]>(event, `/rest/v1/forge_submissions?${query}`)
  return { records: rows.slice(0, 50), hasMore: rows.length > 50 }
})
