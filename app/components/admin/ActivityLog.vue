<script setup lang="ts">
import type { StaffArea } from '~/types/staff'
import { activityKinds, type ActivityKind, type LeadActivityEntry } from '~/types/leads'

const props = defineProps<{ area: StaffArea; recordId: string; canUpdate: boolean; statusKey: string; version: string }>()
const emit = defineEmits<{ unauthorized: [] }>()
const { t, te, locale } = useI18n()
const entries = ref<LeadActivityEntry[]>([])
const kind = ref<ActivityKind>('call')
const body = ref('')
const busy = ref(false)
const error = ref('')
const message = ref('')

function fail(cause: unknown) {
  const code = (cause as { statusCode?: number }).statusCode
  if (code === 401 || code === 403) emit('unauthorized')
  else error.value = 'inquiryAdmin.requestError'
}
async function load() {
  error.value = ''
  try { entries.value = await $fetch<LeadActivityEntry[]>(`/api/forge/admin/activity/${props.area}/${props.recordId}`) }
  catch (cause) { entries.value = []; fail(cause) }
}
async function add() {
  if (busy.value || !body.value.trim()) return
  busy.value = true; error.value = ''; message.value = ''
  try {
    await $fetch(`/api/forge/admin/activity/${props.area}/${props.recordId}`, { method: 'POST', body: { kind: kind.value, body: body.value } })
    body.value = ''; message.value = 'leads.entryAdded'
    await load()
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
/** Older history may hold statuses from before a pipeline change; show those readably too. */
function status(value: unknown) {
  if (typeof value !== 'string') return '–'
  const key = [props.statusKey, 'submissions.statuses', 'inquiryAdmin.statuses'].map(prefix => `${prefix}.${value}`).find(candidate => te(candidate))
  return key ? t(key) : value
}
function priority(value: unknown) { return typeof value === 'string' ? t(`leads.priorities.${value}`) : '–' }
/** Human-readable lines for an audited change; never shows note contents. */
function describe(entry: LeadActivityEntry) {
  if (entry.type === 'download') return [t('leads.downloaded')]
  const d = entry.detail || {}
  const lines: string[] = []
  if (d.status !== d.previous_status) lines.push(t('leads.changeStatus', { from: status(d.previous_status), to: status(d.status) }))
  if (d.priority !== undefined && d.priority !== d.previous_priority) lines.push(t('leads.changePriority', { from: priority(d.previous_priority), to: priority(d.priority) }))
  if (d.assignee_changed) lines.push(t('leads.changeAssignee'))
  if (d.follow_up_changed) lines.push(t('leads.changeFollowUp'))
  if (d.notes_changed) lines.push(t('leads.changeNotes'))
  return lines
}
function dateLabel(value: string) { return new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) }
watch(() => [props.recordId, props.version], load, { immediate: true })
</script>

<template>
  <section class="space-y-4 border-t border-[#383D43] pt-5">
    <h3 class="font-display text-xl font-bold">{{ t('leads.history') }}</h3>
    <p v-if="error" role="alert" class="p-3 border border-[#FF641E] text-[#FF8A52] text-sm">{{ t(error) }}</p>
    <p v-if="message" role="status" class="text-sm text-[#9CE3B9]">{{ t(message) }}</p>
    <form v-if="canUpdate" class="space-y-3" @submit.prevent="add">
      <div class="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-3">
        <label class="block text-xs font-mono-tech uppercase">{{ t('leads.entryKind') }}
          <select v-model="kind" :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm"><option v-for="k in activityKinds" :key="k" :value="k">{{ t(`leads.kinds.${k}`) }}</option></select>
        </label>
        <label class="block text-xs font-mono-tech uppercase">{{ t('leads.entryBody') }}
          <textarea v-model="body" rows="2" maxlength="2000" required :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm normal-case" />
        </label>
      </div>
      <p class="text-xs text-[#A2A8B0]">{{ t('leads.entryHint') }}</p>
      <button type="submit" :disabled="busy || !body.trim()" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50">{{ t('leads.addEntry') }}</button>
    </form>
    <p v-if="!entries.length && !error" class="text-sm text-[#A2A8B0]">{{ t('leads.historyEmpty') }}</p>
    <ol v-else class="space-y-3">
      <li v-for="entry in entries" :key="entry.id" class="border-l-2 pl-3" :class="entry.type === 'activity' ? 'border-[#FF641E]' : 'border-[#383D43]'">
        <p class="text-xs text-[#A2A8B0]">{{ dateLabel(entry.created_at) }} · {{ entry.actor || t('leads.unknownActor') }}</p>
        <template v-if="entry.type === 'activity'">
          <p class="text-xs font-mono-tech uppercase text-[#FF8A52] mt-1">{{ t(`leads.kinds.${entry.kind}`) }}</p>
          <p class="text-sm whitespace-pre-wrap break-words">{{ entry.body }}</p>
        </template>
        <p v-for="line in describe(entry)" v-else :key="line" class="text-sm">{{ line }}</p>
      </li>
    </ol>
  </section>
</template>
