import type { StaffArea } from './staff'

export const leadPriorities = ['low', 'normal', 'high', 'urgent'] as const
export type LeadPriority = typeof leadPriorities[number]

export const activityKinds = ['note', 'call', 'email', 'meeting'] as const
export type ActivityKind = typeof activityKinds[number]

/** Workflow fields shared by quotation, contact and recruitment records. */
export interface LeadFields {
  priority: LeadPriority
  assignee_id: string | null
  follow_up_at: string | null
}

export interface LeadWorkflowUpdate extends LeadFields { status: string; staff_notes: string }

export interface LeadAssignee { user_id: string; email: string }

/** One entry of a record's history: a staff contact log entry or an audited change. */
export interface LeadActivityEntry {
  id: string
  type: 'activity' | 'change' | 'download'
  kind?: ActivityKind
  body?: string
  actor: string | null
  created_at: string
  detail?: Record<string, unknown>
}

export interface InboxAreaSummary {
  open: number
  new: number
  overdue: number
  unassigned: number
  last7Days: number
  won?: number
  lost?: number
}
export interface EmailOutboxSummary { pending: number; retrying: number; dead: number; sent7Days: number }
export interface InboxSummary {
  areas: Partial<Record<StaffArea, InboxAreaSummary>>
  email?: EmailOutboxSummary
  emailEnabled: boolean
}

export interface InboxFilters {
  q: string
  status: string
  priority: LeadPriority | ''
  assignee: string
  overdue: boolean
  from: string
  to: string
}

export function emptyInboxFilters(): InboxFilters {
  return { q: '', status: '', priority: '', assignee: '', overdue: false, from: '', to: '' }
}

/** Query parameters sent to list and export endpoints; empty values are omitted. */
export function inboxFilterQuery(filters: InboxFilters): Record<string, string> {
  const query: Record<string, string> = {}
  for (const key of ['q', 'status', 'priority', 'assignee', 'from', 'to'] as const) {
    const value = filters[key].trim()
    if (value) query[key] = value
  }
  if (filters.overdue) query.overdue = 'true'
  return query
}

/** ISO timestamp → value for `<input type="datetime-local">` in the browser's time zone. */
export function toLocalDateTimeInput(iso: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function fromLocalDateTimeInput(value: string) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function isOverdue(record: LeadFields & { status: string }, terminal: readonly string[], now = Date.now()) {
  return !!record.follow_up_at && Date.parse(record.follow_up_at) < now && !terminal.includes(record.status)
}
