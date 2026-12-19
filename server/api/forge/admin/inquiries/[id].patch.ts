import { z } from 'zod'
import type { InquiryRecord } from '../../../../../app/types/inquiries'
import { staffUpdateSchema } from '../../../../../app/utils/inquirySchema'
import { requireForgeStaff } from '../../../../utils/forgeStaff'
import { forgeRequest, requireSameOrigin } from '../../../../utils/forgeSupabase'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireForgeStaff(event, { area: 'quotes', action: 'update' })
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  const update = staffUpdateSchema.safeParse(await readBody(event))
  if (!id.success || !update.success) throw createError({ statusCode: 400, statusMessage: 'Invalid update' })
  const query = new URLSearchParams({
    id: `eq.${id.data}`, state: 'eq.submitted', updated_at: `eq.${update.data.updated_at}`,
    select: 'id,reference,locale,status,payload,documents,submitted_at,updated_at,staff_notes',
  })
  const rows = await forgeRequest<InquiryRecord[]>(event, `/rest/v1/forge_inquiries?${query}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: {
      status: update.data.status, staff_notes: update.data.staff_notes,
      updated_by: staff.id, updated_at: new Date().toISOString(),
    },
  })
  if (rows.length !== 1) throw createError({ statusCode: 409, statusMessage: 'Inquiry changed; reload before saving' })
  return rows[0]
})
