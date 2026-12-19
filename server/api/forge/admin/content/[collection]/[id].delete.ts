import { z } from 'zod'
import { requireSameOrigin } from '../../../../../utils/forgeSupabase'
import { assertCollection, contentRpc, requireContentStaff, takeContentLimit } from '../../../../../utils/forgeContent'
import { itemIdPattern } from '../../../../../../app/utils/contentSchema'

/** Deletes an unpublished item; its history is kept so it can be restored. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event, { publish: true })
  const collection = assertCollection(getRouterParam(event, 'collection'))
  const id = String(getRouterParam(event, 'id') ?? '')
  const version = z.coerce.number().int().positive().safeParse(getQuery(event).version)
  if (!itemIdPattern.test(id) || !version.success || collection === 'settings') throw createError({ statusCode: 400, statusMessage: 'Invalid delete request' })
  await takeContentLimit(event, staff)
  return { deleted: await contentRpc<boolean>(event, 'forge_content_delete', { p_actor: staff.id, p_collection: collection, p_id: id, p_expected: version.data }) }
})
