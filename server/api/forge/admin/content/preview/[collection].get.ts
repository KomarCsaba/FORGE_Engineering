import { assertCollection, draftCollection, requireContentStaff } from '../../../../../utils/forgeContent'

/** Current drafts of a collection, so staff can preview unpublished changes on the real pages. */
export default defineEventHandler(async (event) => {
  await requireContentStaff(event)
  return await draftCollection(event, assertCollection(getRouterParam(event, 'collection')))
})
