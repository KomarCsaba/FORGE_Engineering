import { z } from 'zod'

const email = z.string().trim().email().max(254).transform(value => value.toLowerCase())

export const personLookupSchema = z.object({ email })
export const personErasureSchema = z.object({
  email,
  /** The records the administrator reviewed; nothing else is erased. */
  ids: z.array(z.string().uuid()).min(1).max(200),
  /** Typed confirmation, so an erasure is never a single click. */
  confirm: z.literal('ERASE'),
})
