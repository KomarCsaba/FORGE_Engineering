import { z } from 'zod'
import type { SubmissionKind, SubmissionRecord } from '../../../../../app/types/submissions'
import { submissionUpdateSchema } from '../../../../../app/utils/submissionSchema'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../utils/forgeStaff'
import { submissionSelect } from '../../../../utils/forgeSubmissions'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event)
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const parsed = submissionUpdateSchema.safeParse(await readBody(event))
  if (!id.success || !parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid update' })
  const target = await forgeRequest<{ kind: SubmissionKind }[]>(event, `/rest/v1/forge_submissions?id=eq.${id.data}&state=eq.submitted&select=kind&limit=1`)
  if (!target[0]) throw createError({ statusCode: 404, statusMessage: 'Submission not found' })
  assertStaffArea(staff, target[0].kind, 'update')
  const query = new URLSearchParams({ id: `eq.${id.data}`, kind: `eq.${target[0].kind}`, state: 'eq.submitted', updated_at: `eq.${parsed.data.updated_at}`, select: submissionSelect })
  const rows = await forgeRequest<SubmissionRecord[]>(event, `/rest/v1/forge_submissions?${query}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: {
    status: parsed.data.status, staff_notes: parsed.data.staff_notes, updated_by: staff.id, updated_at: new Date().toISOString(),
  } })
  if (rows.length !== 1) throw createError({ statusCode: 409, statusMessage: 'Submission changed; reload before saving' })
  return rows[0]
})
