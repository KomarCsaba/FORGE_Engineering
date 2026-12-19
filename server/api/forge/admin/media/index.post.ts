import { requireSameOrigin, takeForgeRateLimit } from '../../../../utils/forgeSupabase'
import { requireContentStaff } from '../../../../utils/forgeContent'
import { mediaUploadSchema, startMediaUpload } from '../../../../utils/forgeMedia'

/** Starts an image upload. Alternative text in both languages and a credit are required. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event)
  const input = mediaUploadSchema.safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid image details' })
  await takeForgeRateLimit(event, `media:${staff.id}`, 100)
  return await startMediaUpload(event, staff.id, input.data)
})
