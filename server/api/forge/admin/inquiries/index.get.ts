import { z } from 'zod'
import { inquiryStatuses, type InquiryRecord } from '../../../../../app/types/inquiries'
import { forgeRequest } from '../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../utils/forgeStaff'

export default defineEventHandler(async (event) => {
  await requireForgeStaff(event, { area: 'quotes', action: 'read' })
  const parsed = z.object({
    page: z.coerce.number().int().min(0).max(1000).default(0),
    status: z.enum(inquiryStatuses).optional(),
  }).safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid filter' })
  const { page, status } = parsed.data
  const query = new URLSearchParams({
    select: 'id,reference,locale,status,payload,documents,submitted_at,updated_at,staff_notes',
    state: 'eq.submitted',
    order: 'submitted_at.desc,id.desc',
    limit: '51',
    offset: String(page * 50),
  })
  if (status) query.set('status', `eq.${status}`)
  const rows = await forgeRequest<InquiryRecord[]>(event, `/rest/v1/forge_inquiries?${query}`)
  return { records: rows.slice(0, 50), hasMore: rows.length > 50 }
})
