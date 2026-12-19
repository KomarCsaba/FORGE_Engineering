import { personLookupSchema } from '../../../../../app/utils/privacySchema'
import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { personRecords, requirePrivacyAdmin } from '../../../../utils/forgePrivacy'
import { auditStaff } from '../../../../utils/forgeStaff'

/** POST, so the email address never appears in a URL or access log. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requirePrivacyAdmin(event)
  const input = personLookupSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid email address' })
  const records = await personRecords(event, input.data.email)
  await auditStaff(event, staff.id, 'personal_data_lookup', 'person', null, { found: records.length })
  return records
})
