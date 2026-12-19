<script setup lang="ts">
import { staffRoles, type StaffRole, type StaffDirectoryEntry, type StaffAuditEntry } from '~/types/staff'

const props = defineProps<{ userId: string }>()
const { t, locale } = useI18n()
const tab = ref<'staff' | 'audit'>('staff')
const entries = ref<StaffDirectoryEntry[]>([])
const changes = reactive<Record<string, { role: StaffRole; active: boolean }>>({})
const audit = ref<StaffAuditEntry[]>([])
const page = ref(0)
const hasMore = ref(false)
const inviteEmail = ref('')
const inviteRole = ref<StaffRole>('viewer')
const busy = ref(false)
const error = ref('')
const message = ref('')

async function load() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try {
    if (tab.value === 'staff') {
      entries.value = await $fetch<StaffDirectoryEntry[]>('/api/forge/admin/staff')
      for (const entry of entries.value) changes[entry.user_id] = { role: entry.role, active: entry.active }
    } else {
      const result = await $fetch<{ records: StaffAuditEntry[]; hasMore: boolean }>('/api/forge/admin/audit', { query: { page: page.value } })
      audit.value = result.records; hasMore.value = result.hasMore
    }
  } catch { error.value = 'inquiryAdmin.requestError' } finally { busy.value = false }
}
async function save(id: string) {
  if (busy.value || !changes[id] || !window.confirm(t('staffSecurity.changeConfirm'))) return
  busy.value = true; error.value = ''; message.value = ''
  try { await $fetch(`/api/forge/admin/staff/${id}`, { method: 'PATCH', body: changes[id] }); message.value = t('staffSecurity.staffSaved') }
  catch { error.value = 'inquiryAdmin.requestError' } finally { busy.value = false }
  if (!error.value) await load()
}
async function invite() {
  if (busy.value || !window.confirm(t('staffSecurity.inviteConfirm', { email: inviteEmail.value }))) return
  busy.value = true; error.value = ''; message.value = ''
  try { await $fetch('/api/forge/admin/staff/invite', { method: 'POST', body: { email: inviteEmail.value, role: inviteRole.value } }); message.value = t('staffSecurity.invited'); inviteEmail.value = '' }
  catch (cause) { error.value = (cause as { statusCode?: number }).statusCode === 503 ? 'staffSecurity.emailDisabled' : 'inquiryAdmin.requestError' }
  finally { busy.value = false }
  if (!error.value) await load()
}
async function setNotify(entry: StaffDirectoryEntry, notify: boolean) {
  if (busy.value) return
  busy.value = true; error.value = ''; message.value = ''
  try { await $fetch(`/api/forge/admin/staff/${entry.user_id}/notifications`, { method: 'POST', body: { notify } }); entry.notify = notify; message.value = t('leads.notificationsSaved') }
  catch { error.value = 'inquiryAdmin.requestError' } finally { busy.value = false }
}
function renderDate(value: string) { return new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) }
onMounted(load)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap gap-2"><button v-for="item in (['staff','audit'] as const)" :key="item" type="button" :disabled="busy" :aria-pressed="tab === item" class="px-4 py-2 border border-[#383D43] text-sm" :class="tab === item ? 'bg-[#F5F5F2] text-[#17191C]' : 'text-[#F5F5F2]'" @click="tab = item; page = 0; load()">{{ t(`staffSecurity.${item}`) }}</button><button type="button" :disabled="busy" class="px-4 py-2 border border-[#383D43] text-sm" @click="load">{{ t('inquiryAdmin.refresh') }}</button></div>
    <p v-if="error" role="alert" class="border border-[#FF641E] p-3 text-[#FF8A52] text-sm">{{ t(error) }}</p>
    <p v-if="message" role="status" class="border border-[#74C799] p-3 text-[#9CE3B9] text-sm">{{ message }}</p>
    <template v-if="tab === 'staff'">
      <form class="border border-[#383D43] bg-[#22252A] p-5 space-y-4" @submit.prevent="invite"><h2 class="font-display text-2xl font-bold">{{ t('staffSecurity.invite') }}</h2><p class="text-sm text-[#A2A8B0]">{{ t('staffSecurity.inviteHint') }}</p><div class="grid sm:grid-cols-2 gap-3"><label class="text-sm">{{ t('inquiryAdmin.email') }}<input v-model="inviteEmail" type="email" required maxlength="254" class="mt-2 block w-full bg-[#17191C] border border-[#383D43] p-3"></label><label class="text-sm">{{ t('staffSecurity.role') }}<select v-model="inviteRole" class="mt-2 block w-full bg-[#17191C] border border-[#383D43] p-3"><option v-for="role in staffRoles" :key="role" :value="role">{{ t(`staffSecurity.roles.${role}`) }}</option></select></label></div><button :disabled="busy" type="submit" class="forge-btn-primary disabled:opacity-50">{{ t('staffSecurity.invite') }}</button></form>
      <section class="border border-[#383D43] bg-[#22252A] p-5"><h2 class="font-display text-2xl font-bold mb-4">{{ t('staffSecurity.staff') }}</h2><p v-if="busy && !entries.length" role="status">{{ t('inquiryAdmin.loading') }}</p><ul class="divide-y divide-[#383D43]"><li v-for="entry in entries" :key="entry.user_id" class="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] gap-3 items-center py-4"><div class="min-w-0"><p class="break-all font-semibold">{{ entry.email }}</p><p class="text-xs text-[#A2A8B0]">{{ entry.user_id === props.userId ? t('staffSecurity.self') : entry.confirmed ? t('staffSecurity.confirmed') : t('staffSecurity.pendingInvite') }}</p><label class="mt-2 flex items-center gap-2 text-xs" :title="t('leads.notificationsHint')"><input type="checkbox" :checked="entry.notify" :disabled="busy || !entry.active" @change="setNotify(entry, ($event.target as HTMLInputElement).checked)">{{ t('leads.notifications') }}</label></div><template v-if="changes[entry.user_id]"><label class="text-sm"><span class="sr-only">{{ t('staffSecurity.role') }}</span><select v-model="changes[entry.user_id]!.role" :disabled="busy || entry.user_id === props.userId" class="w-full bg-[#17191C] border border-[#383D43] p-2 disabled:opacity-60"><option v-for="role in staffRoles" :key="role" :value="role">{{ t(`staffSecurity.roles.${role}`) }}</option></select></label><label class="flex items-center gap-2 text-sm"><input v-model="changes[entry.user_id]!.active" type="checkbox" :disabled="busy || entry.user_id === props.userId">{{ t('staffSecurity.active') }}</label><button type="button" :disabled="busy || entry.user_id === props.userId || (changes[entry.user_id]!.role === entry.role && changes[entry.user_id]!.active === entry.active)" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-30" @click="save(entry.user_id)">{{ t('inquiryAdmin.save') }}</button></template></li></ul></section>
    </template>
    <section v-else class="border border-[#383D43] bg-[#22252A] p-5 space-y-4"><h2 class="font-display text-2xl font-bold">{{ t('staffSecurity.audit') }}</h2><p v-if="!audit.length" class="text-sm text-[#A2A8B0]">{{ t('inquiryAdmin.empty') }}</p><ul class="divide-y divide-[#383D43]"><li v-for="entry in audit" :key="entry.id" class="py-3 space-y-1"><p class="font-semibold text-sm">{{ t(`staffSecurity.actions.${entry.action}`) }}</p><p class="text-xs text-[#A2A8B0] break-all">{{ renderDate(entry.created_at) }} · {{ entry.target_type }} · {{ entries.find(row => row.user_id === entry.actor_id)?.email || entry.actor_id || '-' }}</p><p class="text-xs font-mono-tech break-all">{{ entry.target_id }} {{ Object.keys(entry.detail).length ? JSON.stringify(entry.detail) : '' }}</p></li></ul><div class="flex items-center justify-between"><button type="button" :disabled="busy || !page" class="border border-[#383D43] p-2 disabled:opacity-30" @click="page--; load()">{{ t('inquiryAdmin.previous') }}</button><span class="text-xs">{{ t('inquiryAdmin.page', { page: page + 1 }) }}</span><button type="button" :disabled="busy || !hasMore" class="border border-[#383D43] p-2 disabled:opacity-30" @click="page++; load()">{{ t('inquiryAdmin.next') }}</button></div></section>
  </div>
</template>
