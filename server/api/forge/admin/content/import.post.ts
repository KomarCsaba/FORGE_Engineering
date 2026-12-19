import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { builtInImportItems, contentRpc, requireContentStaff } from '../../../../utils/forgeContent'

/** One-time import of the site's built-in content. Existing items are never overwritten. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event, { admin: true })
  return { imported: await contentRpc<number>(event, 'forge_content_import', { p_actor: staff.id, p_items: builtInImportItems() }) }
})
