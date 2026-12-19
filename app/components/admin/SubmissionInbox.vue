<script setup lang="ts">
import { ArrowDownToLine, ArrowLeft, ArrowRight, RefreshCw } from '@lucide/vue'
import { statusesForKind, submissionTerminalStatuses, type SubmissionKind, type SubmissionRecord } from '~/types/submissions'
import { emptyInboxFilters, inboxFilterQuery, isOverdue, type LeadWorkflowUpdate } from '~/types/leads'
import { getLocalizedText } from '~/utils/formatting'

const props = defineProps<{ kind: SubmissionKind; canUpdate: boolean; canDownload: boolean; canExport: boolean }>()
const emit = defineEmits<{ unauthorized: []; changed: [] }>()
const { locale, t } = useI18n()
const careerPositions = useContentCollection('careers')
const records = ref<SubmissionRecord[]>([])
const selected = ref<SubmissionRecord | null>(null)
const filters = ref(emptyInboxFilters())
const busy = ref(false)
const exporting = ref(false)
const error = ref('')
const saved = ref(false)
const page = ref(0)
const hasMore = ref(false)
const statuses = computed(() => statusesForKind(props.kind))
const statusKey = computed(() => props.kind === 'career' ? 'submissions.careerStatuses' : 'submissions.statuses')
const { assignees, loadAssignees, assigneeEmail, exportCsv } = useLeadTools(() => props.kind)

function handleError(cause: unknown) {
  const code = (cause as { statusCode?: number }).statusCode
  if (code === 401 || code === 403) { records.value = []; selected.value = null; emit('unauthorized'); return }
  error.value = code === 409 ? 'inquiryAdmin.conflict' : code === 400 ? 'leads.invalidSearch' : 'inquiryAdmin.requestError'
}
function choose(record: SubmissionRecord) { selected.value = record; saved.value = false }
async function load() {
  if (busy.value) return
  busy.value = true; error.value = ''; saved.value = false; selected.value = null
  try {
    const data = await $fetch<{ records: SubmissionRecord[]; hasMore: boolean }>('/api/forge/admin/submissions', { query: { kind: props.kind, page: page.value, ...inboxFilterQuery(filters.value) } })
    records.value = data.records
    hasMore.value = data.hasMore
  } catch (cause) { records.value = []; handleError(cause) } finally { busy.value = false }
}
function applyFilters() { page.value = 0; void load() }
async function save(update: LeadWorkflowUpdate) {
  if (!selected.value || busy.value || !props.canUpdate) return
  busy.value = true; error.value = ''; saved.value = false
  try {
    const updated = await $fetch<SubmissionRecord>(`/api/forge/admin/submissions/${selected.value.id}`, { method: 'PATCH', body: { ...update, updated_at: selected.value.updated_at } })
    records.value = records.value.map(rec => rec.id === updated.id ? updated : rec)
    choose(updated); saved.value = true; emit('changed')
  } catch (cause) { handleError(cause) } finally { busy.value = false }
}
async function download(id: string) {
  if (!selected.value || busy.value || !props.canDownload) return
  busy.value = true; error.value = ''
  try {
    const { url } = await $fetch<{ url: string }>(`/api/forge/admin/submissions/${selected.value.id}/documents/${id}`)
    window.location.assign(url)
  } catch (cause) { handleError(cause) } finally { busy.value = false }
}
async function runExport() {
  if (exporting.value) return
  exporting.value = true; error.value = ''
  try { error.value = await exportCsv(filters.value) } finally { exporting.value = false }
}
function position(id?: string) {
  const role = careerPositions.value.find(item => item.id === id)
  return role ? getLocalizedText(role.title, locale.value === 'hu' ? 'hu' : 'en') : id || '-'
}
function overdue(record: SubmissionRecord) { return isOverdue(record, submissionTerminalStatuses[props.kind]) }
function dateLabel(date: string) { return new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) }
defineExpose({ load })
onMounted(() => { void loadAssignees(); void load() })
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap justify-between items-center gap-3">
      <h2 class="font-display text-3xl font-bold">{{ t(kind === 'contact' ? 'submissions.contactInbox' : 'submissions.careerInbox') }}</h2>
      <button type="button" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50" :disabled="busy" @click="load"><RefreshCw class="w-4 h-4" aria-hidden="true" />{{ t('inquiryAdmin.refresh') }}</button>
    </div>
    <p v-if="kind === 'career'" class="text-xs text-[#A2A8B0]">{{ t('submissions.humanDecision') }}</p>
    <p v-if="error" role="alert" class="p-3 border border-[#FF641E] text-[#FF8A52]">{{ t(error) }}</p>
    <p v-if="saved" role="status" class="p-3 border border-[#74C799] text-[#9CE3B9]">{{ t('inquiryAdmin.saved') }}</p>
    <div class="grid lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 border border-[#383D43] bg-[#22252A]">
        <AdminInboxFilters v-model="filters" :statuses="statuses" :status-key="statusKey" :assignees="assignees" :busy="busy" :can-export="canExport" :exporting="exporting" @apply="applyFilters" @export="runExport" />
        <p v-if="busy && !records.length" role="status" class="p-5 text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.loading') }}</p>
        <p v-else-if="!records.length" class="p-5 text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.empty') }}</p>
        <ul v-else class="divide-y divide-[#383D43]">
          <li v-for="record in records" :key="record.id">
            <button type="button" :aria-pressed="selected?.id === record.id" :disabled="busy" class="w-full text-left p-4 flex justify-between gap-3 hover:bg-[#17191C] border-l-2" :class="selected?.id === record.id ? 'border-[#FF641E] bg-[#17191C]' : 'border-transparent'" @click="choose(record)">
              <span class="min-w-0"><span class="block font-mono-tech text-xs text-[#FF8A52]">{{ record.reference }}</span><span class="block mt-1 font-semibold break-words">{{ record.payload.name }}</span><span class="block text-xs text-[#A2A8B0] break-words">{{ record.kind === 'contact' ? record.payload.company : position(record.payload.position) }} · {{ dateLabel(record.submitted_at) }}</span><span class="block text-xs text-[#A2A8B0] break-all">{{ assigneeEmail(record.assignee_id) || t('leads.noAssignee') }}</span></span>
              <span class="shrink-0 flex flex-col items-end gap-1">
                <span class="border border-[#383D43] px-2 py-1 text-[10px] uppercase text-[#FF8A52]">{{ t(`${statusKey}.${record.status}`) }}</span>
                <span v-if="record.priority === 'high' || record.priority === 'urgent'" class="text-[10px] uppercase" :class="record.priority === 'urgent' ? 'text-[#F0A7A7]' : 'text-[#E6C16B]'">{{ t(`leads.priorities.${record.priority}`) }}</span>
                <span v-if="overdue(record)" class="text-[10px] uppercase text-[#F0A7A7]">{{ t('leads.overdueBadge') }}</span>
              </span>
            </button>
          </li>
        </ul>
        <div class="flex justify-between items-center border-t border-[#383D43] p-4"><button type="button" :disabled="busy || !page" :aria-label="t('inquiryAdmin.previous')" class="p-2 border border-[#383D43] disabled:opacity-30" @click="page--; load()"><ArrowLeft class="w-4 h-4" /></button><span class="text-xs">{{ t('inquiryAdmin.page', { page: page + 1 }) }}</span><button type="button" :disabled="busy || !hasMore" :aria-label="t('inquiryAdmin.next')" class="p-2 border border-[#383D43] disabled:opacity-30" @click="page++; load()"><ArrowRight class="w-4 h-4" /></button></div>
      </section>
      <section class="lg:col-span-7 border border-[#383D43] bg-[#22252A] p-5 sm:p-7 space-y-5">
        <p v-if="!selected" class="text-[#A2A8B0] text-sm">{{ t('submissions.select') }}</p>
        <template v-else>
          <div><p class="font-mono-tech text-xs text-[#FF8A52]">{{ selected.reference }} · {{ selected.locale.toUpperCase() }}</p><h3 class="font-display text-3xl font-bold break-words">{{ selected.payload.name }}</h3><p class="text-xs text-[#A2A8B0]">{{ dateLabel(selected.submitted_at) }}<template v-if="selected.follow_up_at"> · <span :class="overdue(selected) ? 'text-[#F0A7A7]' : ''">{{ t('leads.followUpOn', { date: dateLabel(selected.follow_up_at) }) }}</span></template></p></div>
          <dl class="grid sm:grid-cols-2 gap-4 text-sm border-y border-[#383D43] py-5"><div><dt class="text-xs text-[#A2A8B0]">{{ t('contactPage.formEmail') }}</dt><dd class="break-all"><a :href="`mailto:${selected.payload.email}`" class="text-[#FF8A52] underline">{{ selected.payload.email }}</a></dd></div><div v-if="selected.kind === 'contact'"><dt class="text-xs text-[#A2A8B0]">{{ t('inquiryLive.companyName') }}</dt><dd class="break-words">{{ selected.payload.company }}</dd></div><div v-else><dt class="text-xs text-[#A2A8B0]">{{ t('submissions.position') }}</dt><dd>{{ position(selected.payload.position) }}</dd></div><div v-if="selected.payload.phone"><dt class="text-xs text-[#A2A8B0]">{{ t('quote.contact.phone') }}</dt><dd>{{ selected.payload.phone }}</dd></div><div class="sm:col-span-2"><dt class="text-xs text-[#A2A8B0]">{{ t('contactPage.formMessage') }}</dt><dd class="whitespace-pre-wrap break-words">{{ selected.payload.message }}</dd></div></dl>
          <div v-if="selected.documents.length"><p class="text-xs text-[#E6C16B] mb-3">{{ t('inquiryAdmin.unscanned') }}</p><ul class="space-y-2"><li v-for="doc in selected.documents" :key="doc.id" class="flex items-center justify-between border border-[#383D43] p-3 gap-3"><span class="text-sm break-all">{{ doc.name }}</span><button v-if="canDownload" type="button" :disabled="busy" :aria-label="`${t('inquiryAdmin.download')} ${doc.name}`" class="p-2 border border-[#383D43]" @click="download(doc.id)"><ArrowDownToLine class="w-4 h-4" /></button></li></ul></div>
          <AdminLeadWorkflow v-if="canUpdate" :record="selected" :statuses="statuses" :status-key="statusKey" :assignees="assignees" :busy="busy" @save="save" />
          <AdminActivityLog :area="kind" :record-id="selected.id" :can-update="canUpdate" :status-key="statusKey" :version="selected.updated_at" @unauthorized="emit('unauthorized')" />
        </template>
      </section>
    </div>
  </div>
</template>
