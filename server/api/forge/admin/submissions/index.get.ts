import { z } from 'zod'
import { submissionKinds, type SubmissionRecord } from '../../../../../app/types/submissions'
import { inboxQuerySchema } from '../../../../../app/utils/leadSchema'
import { forgeRequest } from '../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../utils/forgeStaff'
import { inboxQuery } from '../../../../utils/forgeInbox'

export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event)
  const query = getQuery(event)
  const kind = z.enum(submissionKinds).safeParse(query.kind)
  const parsed = inboxQuerySchema.safeParse(query)
  if (!kind.success || !parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid filter' })
  assertStaffArea(staff, kind.data, 'read')
  const search = inboxQuery(kind.data, parsed.data, staff.id, { limit: 51, offset: parsed.data.page * 50 })
  const rows = await forgeRequest<SubmissionRecord[]>(event, `/rest/v1/forge_submissions?${search}`)
  return { records: rows.slice(0, 50), hasMore: rows.length > 50 }
})
