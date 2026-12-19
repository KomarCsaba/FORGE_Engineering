import { z } from 'zod'
import type { ActivityKind, LeadActivityEntry } from '../../../../../../app/types/leads'
import type { StaffAuditEntry, StaffDirectoryEntry } from '../../../../../../app/types/staff'
import { forgeRequest } from '../../../../../utils/forgeSupabase'
import { assertStaffArea, requireForgeStaff } from '../../../../../utils/forgeStaff'
import { inboxAreas, requireAreaRecord, staffAreas } from '../../../../../utils/forgeInbox'

interface ActivityRow { id: string; actor_id: string | null; kind: ActivityKind; body: string; created_at: string }

/** Contact history plus audited workflow changes for one record, newest first. */
export default defineEventHandler(async (event): Promise<LeadActivityEntry[]> => {
  const staff = await requireForgeStaff(event)
  const area = z.enum(staffAreas).safeParse(getRouterParam(event, 'area'))
  if (!area.success) throw createError({ statusCode: 400, statusMessage: 'Invalid area' })
  assertStaffArea(staff, area.data, 'read')
  const record = await requireAreaRecord(event, area.data, getRouterParam(event, 'id'))
  const config = inboxAreas[area.data]
  const [activity, audit, directory] = await Promise.all([
    forgeRequest<ActivityRow[]>(event, `/rest/v1/forge_record_activity?record_type=eq.${config.recordType}&record_id=eq.${record.id}&select=id,actor_id,kind,body,created_at&order=created_at.desc&limit=100`),
    forgeRequest<StaffAuditEntry[]>(event, `/rest/v1/forge_staff_audit?target_id=eq.${record.id}&target_type=in.(${config.table},${config.recordType})&action=in.(record_updated,document_download)&select=id,actor_id,action,target_type,target_id,detail,created_at&order=created_at.desc&limit=100`),
    forgeRequest<StaffDirectoryEntry[]>(event, '/rest/v1/rpc/forge_staff_directory', { method: 'POST', body: {} }),
  ])
  const email = (id: string | null) => directory.find(row => row.user_id === id)?.email ?? null
  const entries: LeadActivityEntry[] = [
    ...activity.map(row => ({ id: row.id, type: 'activity' as const, kind: row.kind, body: row.body, actor: email(row.actor_id), created_at: row.created_at })),
    ...audit.map(row => ({ id: row.id, type: row.action === 'document_download' ? 'download' as const : 'change' as const, actor: email(row.actor_id), created_at: row.created_at, detail: row.detail })),
  ]
  return entries.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100)
})
