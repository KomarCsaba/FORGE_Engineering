import type { StaffArea } from '~/types/staff'
import { inboxFilterQuery, type InboxFilters, type LeadAssignee } from '~/types/leads'

/** Shared dashboard helpers: who can own records of an inbox, and CSV export. */
export function useLeadTools(area: () => StaffArea) {
  const assignees = ref<LeadAssignee[]>([])

  async function loadAssignees() {
    try { assignees.value = await $fetch<LeadAssignee[]>('/api/forge/admin/assignees', { query: { area: area() } }) }
    catch { assignees.value = [] }
  }

  function assigneeEmail(id: string | null) {
    return id ? assignees.value.find(row => row.user_id === id)?.email ?? null : null
  }

  /** Downloads the filtered list. Returns an i18n error key, or '' on success. */
  async function exportCsv(filters: InboxFilters) {
    const params = new URLSearchParams({ area: area(), ...inboxFilterQuery(filters) })
    const response = await fetch(`/api/forge/admin/export?${params}`, { credentials: 'same-origin', cache: 'no-store' })
    if (!response.ok) return response.status === 413 ? 'leads.exportTooLarge' : response.status === 401 || response.status === 403 ? 'inquiryAdmin.authError' : 'inquiryAdmin.requestError'
    const name = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') || '')?.[1] || `forge-${area()}.csv`
    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return ''
  }

  return { assignees, loadAssignees, assigneeEmail, exportCsv }
}
