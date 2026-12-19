export const staffRoles = ['admin', 'sales', 'engineering', 'hr', 'editor', 'publisher', 'viewer'] as const
export type StaffRole = typeof staffRoles[number]
export type StaffArea = 'quotes' | 'contact' | 'career'
export type StaffAction = 'read' | 'update' | 'download' | 'export'

const access: Record<StaffRole, Partial<Record<StaffArea, StaffAction[]>>> = {
  admin: { quotes: ['read', 'update', 'download', 'export'], contact: ['read', 'update', 'download', 'export'], career: ['read', 'update', 'download', 'export'] },
  sales: { quotes: ['read', 'update', 'download', 'export'], contact: ['read', 'update', 'export'] },
  engineering: { quotes: ['read', 'update', 'download'] },
  hr: { career: ['read', 'update', 'download', 'export'] },
  editor: {},
  publisher: {},
  viewer: { quotes: ['read'], contact: ['read'] },
}

/** Site content: editors change drafts; publishers and administrators also publish, unpublish and delete. */
export function canEditContent(role: StaffRole) {
  return role === 'admin' || role === 'publisher' || role === 'editor'
}
export function canPublishContent(role: StaffRole) {
  return role === 'admin' || role === 'publisher'
}

export function canAccessStaffArea(role: StaffRole, area: StaffArea, action: StaffAction) {
  return access[role]?.[area]?.includes(action) ?? false
}

export interface StaffFactor { id: string; friendly_name?: string; status: 'verified' | 'unverified'; factor_type: string }
export interface StaffSession { id: string; email: string; role: StaffRole; mfaVerified: boolean; factors: StaffFactor[] }
export interface StaffDirectoryEntry { user_id: string; email: string; role: StaffRole; active: boolean; created_at: string; confirmed: boolean; notify: boolean }
export interface StaffAuditEntry { id: string; actor_id: string | null; action: string; target_type: string; target_id: string | null; created_at: string; detail: Record<string, unknown> }
