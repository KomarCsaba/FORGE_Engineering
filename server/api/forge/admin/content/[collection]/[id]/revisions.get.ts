import type { ContentRevision } from '../../../../../../../app/types/cms'
import { itemIdPattern } from '../../../../../../../app/utils/contentSchema'
import { forgeRequest } from '../../../../../../utils/forgeSupabase'
import { assertCollection, requireContentStaff } from '../../../../../../utils/forgeContent'

/** Version history of one item, newest first (also works for deleted items). */
export default defineEventHandler(async (event): Promise<ContentRevision[]> => {
  await requireContentStaff(event)
  const collection = assertCollection(getRouterParam(event, 'collection'))
  const id = String(getRouterParam(event, 'id') ?? '')
  if (!itemIdPattern.test(id)) throw createError({ statusCode: 400, statusMessage: 'Invalid content id' })
  const rows = await forgeRequest<{ id: string; version: number; action: ContentRevision['action']; actor_id: string | null; created_at: string }[]>(event,
    `/rest/v1/forge_content_revisions?select=id,version,action,actor_id,created_at&collection=eq.${collection}&item_id=eq.${id}&order=created_at.desc&limit=100`)
  return rows.map(row => ({ id: row.id, version: row.version, action: row.action, actorId: row.actor_id, createdAt: row.created_at }))
})
