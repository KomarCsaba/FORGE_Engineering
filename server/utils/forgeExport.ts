import type { StaffArea } from '../../app/types/staff'
import type { InquiryRecord } from '../../app/types/inquiries'
import type { SubmissionRecord } from '../../app/types/submissions'
import type { LeadAssignee } from '../../app/types/leads'

/**
 * Neutralises spreadsheet formula injection: a cell starting with = + - @ or a
 * control character is prefixed with an apostrophe, then CSV-quoted.
 */
export function csvCell(value: unknown) {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function toCsv(rows: unknown[][]) {
  // Byte-order mark so spreadsheet applications detect UTF-8 (Hungarian accents).
  return '﻿' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

/**
 * Export columns deliberately exclude internal notes, free-text messages and
 * document names: exports carry only what is needed to follow up a lead.
 */
export function exportRows(area: StaffArea, records: (InquiryRecord | SubmissionRecord)[], assignees: LeadAssignee[]) {
  const owner = (id: string | null) => assignees.find(row => row.user_id === id)?.email ?? ''
  const common = (r: InquiryRecord | SubmissionRecord) => [r.reference, r.submitted_at, r.status, r.priority, owner(r.assignee_id), r.follow_up_at ?? '']
  const head = ['reference', 'submitted_at', 'status', 'priority', 'assignee', 'follow_up_at']
  if (area === 'quotes') {
    return [
      [...head, 'company', 'contact_name', 'email', 'phone', 'project_type', 'location', 'floor_area_sqm', 'budget_band', 'services'],
      ...(records as InquiryRecord[]).map(r => [...common(r), r.payload.contact.companyName, r.payload.contact.contactName, r.payload.contact.email,
        r.payload.contact.phone, r.payload.projectType, r.payload.location, r.payload.floorArea ?? '', r.payload.budgetBand, r.payload.services.join(' ')]),
    ]
  }
  if (area === 'contact') {
    return [[...head, 'name', 'email', 'company'], ...(records as SubmissionRecord[]).map(r => [...common(r), r.payload.name, r.payload.email, r.payload.company ?? ''])]
  }
  return [[...head, 'name', 'email', 'phone', 'position'], ...(records as SubmissionRecord[]).map(r => [...common(r), r.payload.name, r.payload.email, r.payload.phone ?? '', r.payload.position ?? ''])]
}
