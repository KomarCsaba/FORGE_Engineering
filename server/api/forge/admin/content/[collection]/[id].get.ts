import { assertCollection, getContent, requireContentStaff } from '../../../../../utils/forgeContent'
import { itemIdPattern } from '../../../../../../app/utils/contentSchema'

export default defineEventHandler(async (event) => {
  await requireContentStaff(event)
  const id = String(getRouterParam(event, 'id') ?? '')
  if (!itemIdPattern.test(id)) throw createError({ statusCode: 400, statusMessage: 'Invalid content id' })
  return await getContent(event, assertCollection(getRouterParam(event, 'collection')), id)
})
