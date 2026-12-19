import { assertCollection, listContent, requireContentStaff } from '../../../../utils/forgeContent'

export default defineEventHandler(async (event) => {
  await requireContentStaff(event)
  return await listContent(event, assertCollection(getQuery(event).collection))
})
