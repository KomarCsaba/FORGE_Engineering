import { z } from 'zod'
import { requireSameOrigin } from '../../../../../utils/forgeSupabase'
import { assertCollection, checkDraft, contentRpc, requireContentStaff, takeContentLimit } from '../../../../../utils/forgeContent'
import { itemIdPattern } from '../../../../../../app/utils/contentSchema'

const saveSchema = z.object({
  data: z.record(z.string(), z.unknown()),
  position: z.number().int().min(0).max(100000).nullable(),
  /** Version the editor loaded; null when creating. */
  expectedVersion: z.number().int().positive().nullable(),
})

/** Saves a draft. Visitors keep seeing the published copy until it is published. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event)
  const collection = assertCollection(getRouterParam(event, 'collection'))
  const id = String(getRouterParam(event, 'id') ?? '')
  const input = saveSchema.safeParse(await readBody(event))
  if (!itemIdPattern.test(id) || !input.success || (collection === 'settings' && id !== 'site')) throw createError({ statusCode: 400, statusMessage: 'Invalid content change' })
  checkDraft(collection, id, input.data.data)
  await takeContentLimit(event, staff)
  const version = await contentRpc<number>(event, 'forge_content_save', {
    p_actor: staff.id, p_collection: collection, p_id: id, p_data: input.data.data, p_position: input.data.position, p_expected: input.data.expectedVersion,
  })
  return { version }
})
