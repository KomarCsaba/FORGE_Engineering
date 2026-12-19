import { createError } from 'h3'
import type { H3Event } from 'h3'
import { z } from 'zod'
import { canAccessStaffArea, staffRoles, type StaffArea, type StaffDirectoryEntry } from '../../app/types/staff'
import { inquiryStatuses, inquiryTerminalStatuses } from '../../app/types/inquiries'
import { careerStatuses, contactStatuses, submissionTerminalStatuses } from '../../app/types/submissions'
import type { LeadAssignee } from '../../app/types/leads'
import type { InboxQuery } from '../../app/utils/leadSchema'
import { forgeRequest } from './forgeSupabase'

export const staffAreas = ['quotes', 'contact', 'career'] as const satisfies readonly StaffArea[]
export const leadColumns = 'priority,assignee_id,follow_up_at'
export const inquirySelect = `id,reference,locale,status,payload,documents,submitted_at,updated_at,staff_notes,${leadColumns}`
export const submissionSelect = `id,reference,kind,locale,status,payload,documents,submitted_at,updated_at,staff_notes,${leadColumns}`

interface AreaConfig {
  table: 'forge_inquiries' | 'forge_submissions'
  recordType: 'inquiry' | 'contact' | 'career'
  kind?: 'contact' | 'career'
  select: string
  statuses: readonly string[]
  terminal: readonly string[]
  search: readonly string[]
}

export const inboxAreas: Record<StaffArea, AreaConfig> = {
  quotes: {
    table: 'forge_inquiries', recordType: 'inquiry', select: inquirySelect, statuses: inquiryStatuses, terminal: inquiryTerminalStatuses,
    search: ['reference', 'payload->contact->>companyName', 'payload->contact->>contactName', 'payload->contact->>email', 'payload->>location'],
  },
  contact: {
    table: 'forge_submissions', recordType: 'contact', kind: 'contact', select: submissionSelect, statuses: contactStatuses, terminal: submissionTerminalStatuses.contact,
    search: ['reference', 'payload->>name', 'payload->>email', 'payload->>company'],
  },
  career: {
    table: 'forge_submissions', recordType: 'career', kind: 'career', select: submissionSelect, statuses: careerStatuses, terminal: submissionTerminalStatuses.career,
    search: ['reference', 'payload->>name', 'payload->>email'],
  },
}

/**
 * Builds the PostgREST query for an inbox list or export. Every value has already
 * been validated by `inboxQuerySchema`, so it can be embedded without quoting.
 */
export function inboxQuery(area: StaffArea, filters: InboxQuery, staffId: string, page: { limit: number; offset: number }, now = new Date()) {
  const config = inboxAreas[area]
  if (filters.status && !config.statuses.includes(filters.status)) throw createError({ statusCode: 400, statusMessage: 'Invalid filter' })
  const query = new URLSearchParams({ select: config.select, state: 'eq.submitted', order: 'submitted_at.desc,id.desc', limit: String(page.limit), offset: String(page.offset) })
  if (config.kind) query.set('kind', `eq.${config.kind}`)
  if (filters.status) query.set('status', `eq.${filters.status}`)
  if (filters.priority) query.set('priority', `eq.${filters.priority}`)
  if (filters.assignee === 'unassigned') query.set('assignee_id', 'is.null')
  else if (filters.assignee) query.set('assignee_id', `eq.${filters.assignee === 'me' ? staffId : filters.assignee}`)
  if (filters.overdue) {
    query.set('follow_up_at', `lt.${now.toISOString()}`)
    if (!filters.status) query.append('status', `not.in.(${config.terminal.join(',')})`)
  }
  if (filters.from) query.append('submitted_at', `gte.${filters.from}T00:00:00Z`)
  if (filters.to) query.append('submitted_at', `lt.${new Date(Date.parse(`${filters.to}T00:00:00Z`) + 86400000).toISOString()}`)
  if (filters.q) {
    // Whitespace becomes a wildcard so "anna kovacs" also matches "Anna  Kovács Kft.".
    const pattern = `*${filters.q.trim().split(/\s+/).join('*')}*`
    query.set('or', `(${config.search.map(column => `${column}.ilike.${pattern}`).join(',')})`)
  }
  return query
}

/** Loads a submitted record of the given area, or 404. Guards against tampered IDs across areas. */
export async function requireAreaRecord<T = { id: string }>(event: H3Event, area: StaffArea, id: unknown, select = 'id') {
  const parsed = z.string().uuid().safeParse(id)
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid record' })
  const config = inboxAreas[area]
  const query = new URLSearchParams({ id: `eq.${parsed.data}`, state: 'eq.submitted', select, limit: '1' })
  if (config.kind) query.set('kind', `eq.${config.kind}`)
  const rows = await forgeRequest<T[]>(event, `/rest/v1/${config.table}?${query}`)
  if (!rows[0]) throw createError({ statusCode: 404, statusMessage: 'Record not found' })
  return rows[0]
}

/** Active staff who may read the area, i.e. who can be made responsible for its records. */
export async function areaAssignees(event: H3Event, area: StaffArea): Promise<LeadAssignee[]> {
  const directory = await forgeRequest<StaffDirectoryEntry[]>(event, '/rest/v1/rpc/forge_staff_directory', { method: 'POST', body: {} })
  return directory
    .filter(row => row.active && row.confirmed && z.enum(staffRoles).safeParse(row.role).success && canAccessStaffArea(row.role, area, 'read'))
    .map(({ user_id, email }) => ({ user_id, email }))
}

export async function assertAssignable(event: H3Event, area: StaffArea, assignee: string | null | undefined) {
  if (!assignee) return
  if (!(await areaAssignees(event, area)).some(row => row.user_id === assignee)) {
    throw createError({ statusCode: 400, statusMessage: 'Assignee cannot access this inbox' })
  }
}

/** Only fields present in the request are changed; absent workflow fields stay as they are. */
export function leadPatch(update: { priority?: string; assignee_id?: string | null; follow_up_at?: string | null }) {
  const patch: Record<string, string | null> = {}
  if (update.priority !== undefined) patch.priority = update.priority
  if (update.assignee_id !== undefined) patch.assignee_id = update.assignee_id
  if (update.follow_up_at !== undefined) patch.follow_up_at = update.follow_up_at
  return patch
}
