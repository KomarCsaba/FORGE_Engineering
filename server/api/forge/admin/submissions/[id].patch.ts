import { z } from 'zod'
import { statusesForKind, type SubmissionKind, type SubmissionRecord } from '../../../../../app/types/submissions'
import { submissionUpdateSchema } from '../../../../../app/utils/submissionSchema'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../utils/forgeStaff'
import { assertAssignable, leadPatch, submissionSelect } from '../../../../utils/forgeInbox'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event)
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const parsed = submissionUpdateSchema.safeParse(await readBody(event))
  if (!id.success || !parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid update' })
  const target = await forgeRequest<{ kind: SubmissionKind }[]>(event, `/rest/v1/forge_submissions?id=eq.${id.data}&state=eq.submitted&select=kind&limit=1`)
  if (!target[0]) throw createError({ statusCode: 404, statusMessage: 'Submission not found' })
  const kind = target[0].kind
  assertStaffArea(staff, kind, 'update')
  // Contact and recruitment records have separate pipelines.
  if (!statusesForKind(kind).includes(parsed.data.status)) throw createError({ statusCode: 400, statusMessage: 'Invalid status' })
  await assertAssignable(event, kind, parsed.data.assignee_id)
  const query = new URLSearchParams({ id: `eq.${id.data}`, kind: `eq.${kind}`, state: 'eq.submitted', updated_at: `eq.${parsed.data.updated_at}`, select: submissionSelect })
  const rows = await forgeRequest<SubmissionRecord[]>(event, `/rest/v1/forge_submissions?${query}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: {
    status: parsed.data.status, staff_notes: parsed.data.staff_notes, ...leadPatch(parsed.data), updated_by: staff.id, updated_at: new Date().toISOString(),
  } })
  if (rows.length !== 1) throw createError({ statusCode: 409, statusMessage: 'Submission changed; reload before saving' })
  return rows[0]
})
