import { z } from 'zod'
import { requireSameOrigin } from '../../../../../utils/forgeSupabase'
import { requireContentStaff } from '../../../../../utils/forgeContent'
import { finishMediaUpload } from '../../../../../utils/forgeMedia'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  await requireContentStaff(event)
  const id = z.string().uuid().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 400, statusMessage: 'Invalid image' })
  return await finishMediaUpload(event, id.data)
})
