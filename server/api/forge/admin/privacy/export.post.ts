import { personLookupSchema } from '../../../../../app/utils/privacySchema'
import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { personExport, requirePrivacyAdmin } from '../../../../utils/forgePrivacy'
import { auditStaff } from '../../../../utils/forgeStaff'

/** Machine-readable copy of one person's data, for an access or portability request. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requirePrivacyAdmin(event)
  const input = personLookupSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid email address' })
  const data = await personExport(event, input.data.email)
  const count = data.inquiries.length + data.submissions.length
  if (!count) throw createError({ statusCode: 404, statusMessage: 'No records found' })
  await auditStaff(event, staff.id, 'personal_data_exported', 'person', null, { records: count })
  setResponseHeaders(event, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Disposition': `attachment; filename="forge-personal-data-${new Date().toISOString().slice(0, 10)}.json"`,
    'X-Content-Type-Options': 'nosniff',
  })
  return JSON.stringify(data, null, 2)
})
