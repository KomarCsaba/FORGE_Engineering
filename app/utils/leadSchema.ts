import { z } from 'zod'
import { activityKinds, leadPriorities } from '../types/leads'

const blankToUndefined = (value: unknown) => typeof value === 'string' && value.trim() === '' ? undefined : value

/**
 * Free-text search. The character set is deliberately narrow so the value can be
 * embedded in a PostgREST `or=(...)` filter without quoting or escaping.
 */
export const inboxSearchPattern = /^[\p{L}\p{N} @._+-]{1,80}$/u

export const inboxQuerySchema = z.object({
  page: z.coerce.number().int().min(0).max(1000).default(0),
  q: z.preprocess(blankToUndefined, z.string().trim().regex(inboxSearchPattern).optional()),
  status: z.preprocess(blankToUndefined, z.string().regex(/^[a-z_]{1,30}$/).optional()),
  priority: z.preprocess(blankToUndefined, z.enum(leadPriorities).optional()),
  assignee: z.preprocess(blankToUndefined, z.union([z.literal('me'), z.literal('unassigned'), z.string().uuid()]).optional()),
  overdue: z.preprocess(blankToUndefined, z.literal('true').optional()),
  from: z.preprocess(blankToUndefined, z.iso.date().optional()),
  to: z.preprocess(blankToUndefined, z.iso.date().optional()),
}).refine(query => !query.from || !query.to || query.from <= query.to, { message: 'Invalid date range', path: ['to'] })
export type InboxQuery = z.infer<typeof inboxQuerySchema>

/** Workflow fields accepted by every staff update, in addition to status and notes. */
export const leadUpdateFields = {
  priority: z.enum(leadPriorities),
  assignee_id: z.string().uuid().nullable(),
  follow_up_at: z.iso.datetime({ offset: true }).nullable(),
}

export const activityEntrySchema = z.object({
  kind: z.enum(activityKinds),
  body: z.string().trim().min(1).max(2000),
})
