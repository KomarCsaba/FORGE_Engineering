import { requireContentStaff } from '../../../../utils/forgeContent'
import { listMedia } from '../../../../utils/forgeMedia'

export default defineEventHandler(async (event) => {
  await requireContentStaff(event)
  return await listMedia(event)
})
