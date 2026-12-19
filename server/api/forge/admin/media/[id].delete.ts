import { z } from 'zod'
import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { requireContentStaff } from '../../../../utils/forgeContent'
import { deleteMedia } from '../../../../utils/forgeMedia'

/** Deletes an image that no draft or published content uses. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event, { publish: true })
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Invalid image' })
  await deleteMedia(event, staff.id, id.data)
  return { deleted: true }
})
