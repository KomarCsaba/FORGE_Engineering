import type { H3Event } from 'h3'
import { createError } from 'h3'
import type { PersonRecord } from '../../app/types/privacy'
import { forgeRequest, takeForgeRateLimit } from './forgeSupabase'
import { requireForgeStaff } from './forgeStaff'

/** Data-subject requests are administrator-only, MFA-verified and rate limited per administrator. */
export async function requirePrivacyAdmin(event: H3Event) {
  const staff = await requireForgeStaff(event, { admin: true })
  await takeForgeRateLimit(event, `privacy:${staff.id}`, 30)
  return staff
}

export async function personRecords(event: H3Event, email: string) {
  return await forgeRequest<PersonRecord[]>(event, '/rest/v1/rpc/forge_person_records', { method: 'POST', body: { p_email: email } }) ?? []
}

const selects = {
  inquiry: 'id,reference,locale,state,status,priority,payload,documents,staff_notes,follow_up_at,created_at,submitted_at,updated_at',
  submission: 'id,reference,kind,locale,state,status,priority,payload,documents,staff_notes,follow_up_at,created_at,submitted_at,updated_at',
}

/** Full copy of everything held about the person: records, document list and contact history. */
export async function personExport(event: H3Event, email: string) {
  const records = await personRecords(event, email)
  const ids = (type: 'inquiry' | 'submission') => records.filter(r => (r.record_type === 'inquiry') === (type === 'inquiry')).map(r => r.id)
  const fetchRows = async (table: string, select: string, list: string[]) => list.length
    ? await forgeRequest<Record<string, unknown>[]>(event, `/rest/v1/${table}?id=in.(${list.join(',')})&select=${select}`)
    : []
  const allIds = records.map(r => r.id)
  const [inquiries, submissions, activity] = await Promise.all([
    fetchRows('forge_inquiries', selects.inquiry, ids('inquiry')),
    fetchRows('forge_submissions', selects.submission, ids('submission')),
    allIds.length
      ? forgeRequest<Record<string, unknown>[]>(event, `/rest/v1/forge_record_activity?record_id=in.(${allIds.join(',')})&select=record_type,record_id,kind,body,created_at&order=created_at`)
      : [],
  ])
  // Storage paths are internal; the export lists each document's name and size.
  const strip = (rows: Record<string, unknown>[]) => rows.map(row => ({
    ...row,
    documents: (row.documents as { name: string; sizeBytes: number }[] | undefined)?.map(({ name, sizeBytes }) => ({ name, sizeBytes })) ?? [],
  }))
  return { email, exportedAt: new Date().toISOString(), inquiries: strip(inquiries), submissions: strip(submissions), contactHistory: activity }
}

/** Erases the reviewed records in one database transaction, then their stored documents. */
export async function erasePerson(event: H3Event, actor: string, email: string, ids: string[]) {
  const result = await forgeRequest<{ references: string[]; paths: string[] } | null>(event, '/rest/v1/rpc/forge_erase_person',
    { method: 'POST', body: { p_actor: actor, p_email: email, p_ids: ids } })
  if (!result) throw createError({ statusCode: 400, statusMessage: 'Nothing to erase' })
  let pendingFiles = 0
  if (result.paths.length) {
    try {
      await forgeRequest(event, '/storage/v1/object/forge-inquiry-documents', { method: 'DELETE', body: { prefixes: result.paths } })
    } catch {
      // The records are already gone, so the files are unreferenced: the daily cleanup removes them.
      pendingFiles = result.paths.length
    }
  }
  return { references: result.references, pendingFiles }
}
