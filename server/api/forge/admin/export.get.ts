import { z } from 'zod'
import type { InquiryRecord } from '../../../../app/types/inquiries'
import type { SubmissionRecord } from '../../../../app/types/submissions'
import { inboxQuerySchema } from '../../../../app/utils/leadSchema'
import { forgeRequest, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { assertStaffArea, auditStaff, requireForgeStaff } from '../../../utils/forgeStaff'
import { areaAssignees, inboxAreas, inboxQuery, staffAreas } from '../../../utils/forgeInbox'
import { exportRows, toCsv } from '../../../utils/forgeExport'

const exportLimit = 1000

/** Permission-checked, audited CSV export of the currently filtered inbox. */
export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event)
  const query = getQuery(event)
  const area = z.enum(staffAreas).safeParse(query.area)
  const filters = inboxQuerySchema.safeParse(query)
  if (!area.success || !filters.success) throw createError({ statusCode: 400, statusMessage: 'Invalid export' })
  assertStaffArea(staff, area.data, 'export')
  await takeForgeRateLimit(event, `export:${staff.id}`, 20)
  const search = inboxQuery(area.data, { ...filters.data, page: 0 }, staff.id, { limit: exportLimit + 1, offset: 0 })
  const rows = await forgeRequest<(InquiryRecord | SubmissionRecord)[]>(event, `/rest/v1/${inboxAreas[area.data].table}?${search}`)
  if (rows.length > exportLimit) throw createError({ statusCode: 413, statusMessage: 'Too many records; narrow the filter' })
  const filtered = ['q', 'status', 'priority', 'assignee', 'overdue', 'from', 'to'].filter(key => filters.data[key as keyof typeof filters.data] !== undefined)
  // Record who exported what scope, never the exported data itself.
  await auditStaff(event, staff.id, 'records_exported', area.data, null, { count: rows.length, filters: filtered.join(',') || 'none' })
  const csv = toCsv(exportRows(area.data, rows, await areaAssignees(event, area.data)))
  setResponseHeaders(event, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="forge-${area.data}-${new Date().toISOString().slice(0, 10)}.csv"`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  return csv
})
