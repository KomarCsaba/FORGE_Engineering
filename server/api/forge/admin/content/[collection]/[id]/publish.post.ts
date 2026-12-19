import { z } from 'zod'
import { requireSameOrigin } from '../../../../../../utils/forgeSupabase'
import { assertCollection, checkPublishable, contentRpc, getContent, requireContentStaff, takeContentLimit } from '../../../../../../utils/forgeContent'

/** Publishes the draft the publisher reviewed (its version), after checking links site-wide. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event, { publish: true })
  const collection = assertCollection(getRouterParam(event, 'collection'))
  const input = z.object({ expectedVersion: z.number().int().positive() }).safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid publish request' })
  const record = await getContent(event, collection, String(getRouterParam(event, 'id') ?? ''))
  if (record.version !== input.data.expectedVersion) throw createError({ statusCode: 409, statusMessage: 'Content changed by someone else' })
  await checkPublishable(event, collection, record.id, record.draft)
  await takeContentLimit(event, staff)
  return await contentRpc<{ version: number; slug: string | null; previousSlug: string | null }>(event, 'forge_content_publish', {
    p_actor: staff.id, p_collection: collection, p_id: record.id, p_expected: input.data.expectedVersion,
  })
})
