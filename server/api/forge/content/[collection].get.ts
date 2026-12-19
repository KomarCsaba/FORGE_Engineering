import { assertCollection, publishedCollection } from '../../../utils/forgeContent'

/**
 * Published content of one collection, as visitors see it. Cached by the CDN for a minute, so
 * pages and client-side navigation pick up a publish within about a minute.
 */
export default defineEventHandler(async (event) => {
  const collection = assertCollection(getRouterParam(event, 'collection'))
  const items = await publishedCollection(event, collection)
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300')
  return items
})
