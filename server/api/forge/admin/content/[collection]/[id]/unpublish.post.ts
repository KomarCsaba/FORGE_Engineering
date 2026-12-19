import { requireSameOrigin } from '../../../../../../utils/forgeSupabase'
import { assertCollection, contentRpc, getContent, publishedReferences, requireContentStaff, takeContentLimit } from '../../../../../../utils/forgeContent'

/** Takes an item off the site. Refused while other published items still link to it. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event, { publish: true })
  const collection = assertCollection(getRouterParam(event, 'collection'))
  if (collection === 'settings') throw createError({ statusCode: 400, statusMessage: 'Settings cannot be unpublished' })
  const record = await getContent(event, collection, String(getRouterParam(event, 'id') ?? ''))
  const linked = await publishedReferences(event, collection, record.id)
  if (linked.length) throw createError({ statusCode: 409, statusMessage: 'Still linked from published content', data: { issues: linked } })
  await takeContentLimit(event, staff)
  return { unpublished: await contentRpc<boolean>(event, 'forge_content_unpublish', { p_actor: staff.id, p_collection: collection, p_id: record.id }) }
})
