import type { InquiryRecord } from '../../../../../app/types/inquiries'
import { inboxQuerySchema } from '../../../../../app/utils/leadSchema'
import { forgeRequest } from '../../../../utils/forgeSupabase'
import { requireForgeStaff } from '../../../../utils/forgeStaff'
import { inboxQuery } from '../../../../utils/forgeInbox'

export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event, { area: 'quotes', action: 'read' })
  const parsed = inboxQuerySchema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid filter' })
  const query = inboxQuery('quotes', parsed.data, staff.id, { limit: 51, offset: parsed.data.page * 50 })
  const rows = await forgeRequest<InquiryRecord[]>(event, `/rest/v1/forge_inquiries?${query}`)
  return { records: rows.slice(0, 50), hasMore: rows.length > 50 }
})
