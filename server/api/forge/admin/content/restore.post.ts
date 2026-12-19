import { z } from 'zod'
import { requireSameOrigin } from '../../../../utils/forgeSupabase'
import { contentRpc, requireContentStaff, takeContentLimit } from '../../../../utils/forgeContent'

/** Copies an earlier version into the draft. It goes live only when published again. */
export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const staff = await requireContentStaff(event)
  const input = z.object({ revisionId: z.string().uuid(), expectedVersion: z.number().int().positive().nullable() }).safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400, statusMessage: 'Invalid restore request' })
  await takeContentLimit(event, staff)
  const version = await contentRpc<number | null>(event, 'forge_content_restore', { p_actor: staff.id, p_revision: input.data.revisionId, p_expected: input.data.expectedVersion })
  if (version === null) throw createError({ statusCode: 404, statusMessage: 'Version not found' })
  return { version }
})
