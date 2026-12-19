import { personErasureSchema } from '../../../../../app/utils/privacySchema'
import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { erasePerson, requirePrivacyAdmin } from '../../../../utils/forgePrivacy'

/**
 * Erasure request: deletes the reviewed records, their documents, contact history and queued
 * emails. The database function audits each erased record by reference only.
 */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requirePrivacyAdmin(event)
  const input = personErasureSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid erasure request' })
  return await erasePerson(event, staff.id, input.data.email, input.data.ids)
})
