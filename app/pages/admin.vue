<script setup lang="ts">
import { ArrowDownToLine, ArrowLeft, ArrowRight, LogOut, RefreshCw, ShieldCheck } from '@lucide/vue'
import { inquiryStatuses, inquiryTerminalStatuses, type InquiryRecord, type InquiryStatus } from '~/types/inquiries'
import { emptyInboxFilters, inboxFilterQuery, isOverdue, type LeadWorkflowUpdate } from '~/types/leads'
import { formatFileSize, formatAreaSqm } from '~/utils/formatting'
import { canAccessStaffArea, canEditContent, canPublishContent, type StaffSession, type StaffArea } from '~/types/staff'

definePageMeta({ layout: false })
const { locale, t } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const config = useRuntimeConfig()
const cmsOn = computed(() => String(config.public.cmsEnabled) === 'true')
const enabled = computed(() => String(config.public.inquiriesEnabled) === 'true' || cmsOn.value)
const language = computed(() => locale.value === 'hu' ? 'hu' : 'en')
useForgeSeo(() => ({ title: t('inquiryAdmin.title'), description: t('inquiryAdmin.title'), forceNoIndex: true }))

const staff = ref<StaffSession | null>(null)
type StaffTab = StaffArea | 'content' | 'security' | 'management' | 'privacy'
const inbox = ref<StaffTab>('quotes')
const availableTabs = computed<StaffTab[]>(() => {
  if (!staff.value?.mfaVerified) return []
  const areas = (['quotes', 'contact', 'career'] as const).filter(area => canAccessStaffArea(staff.value!.role, area, 'read'))
  const content = cmsOn.value && canEditContent(staff.value.role) ? ['content' as const] : []
  return [...areas, ...content, ...(staff.value.role === 'admin' ? ['management' as const, 'privacy' as const] : []), 'security']
})
function allowed(area: StaffArea, action: 'read' | 'update' | 'download' | 'export') { return !!staff.value?.mfaVerified && canAccessStaffArea(staff.value.role, area, action) }
function tabLabel(item: StaffTab) { return item === 'content' ? 'cms.tab' : item === 'quotes' ? 'inquiryAdmin.inquiries' : item === 'contact' ? 'submissions.contactInbox' : item === 'career' ? 'submissions.careerInbox' : item === 'management' ? 'staffSecurity.management' : item === 'privacy' ? 'dataRequests.tab' : 'staffSecurity.security' }
const recovery = ref(false)
const signOutDialog = ref<HTMLDialogElement | null>(null)
function confirmSignOut() { signOutDialog.value?.showModal() }
async function finishSignOut() { signOutDialog.value?.close(); await signOut() }
const email = ref('')
const password = ref('')
const checking = ref(true)
const busy = ref(false)
const errorKey = ref('')
const message = ref('')
const records = ref<InquiryRecord[]>([])
const filters = ref(emptyInboxFilters())
const page = ref(0)
const hasMore = ref(false)
const selected = ref<InquiryRecord | null>(null)
const exporting = ref(false)
const summaryPanel = ref<{ load: () => Promise<void> } | null>(null)
const { assignees, loadAssignees, assigneeEmail, exportCsv } = useLeadTools(() => 'quotes')
const statusClass: Record<InquiryStatus, string> = {
  new: 'border-[#FF641E] text-[#FF8A52]',
  reviewing: 'border-[#A2A8B0] text-[#D4D5D0]',
  consultation: 'border-[#B8A0F8] text-[#D6C8FF]',
  proposal_sent: 'border-[#E6C16B] text-[#E6C16B]',
  won: 'border-[#74C799] text-[#9CE3B9]',
  lost: 'border-[#E28B8B] text-[#F0A7A7]',
}

function handleError(error: unknown) {
  const code = (error as { statusCode?: number }).statusCode
  if (code === 401 || code === 403) {
    staff.value = null
    records.value = []
    selected.value = null
    errorKey.value = 'inquiryAdmin.authError'
  } else if (code === 429) errorKey.value = 'inquiryAdmin.rateError'
  else if (code === 409) errorKey.value = 'inquiryAdmin.conflict'
  else if (code === 503) errorKey.value = 'inquiryAdmin.notConfigured'
  else errorKey.value = 'inquiryAdmin.requestError'
}

function clearStaff() {
  staff.value = null
  records.value = []
  selected.value = null
  inbox.value = 'quotes'
  errorKey.value = 'inquiryAdmin.authError'
}

function chooseRecord(record: InquiryRecord) {
  selected.value = record
  message.value = ''
}

async function loadRecords() {
  if (busy.value || !allowed('quotes', 'read')) return
  busy.value = true
  errorKey.value = ''
  try {
    const data = await $fetch<{ records: InquiryRecord[]; hasMore: boolean }>('/api/forge/admin/inquiries', {
      query: { page: page.value, ...inboxFilterQuery(filters.value) },
    })
    records.value = data.records
    hasMore.value = data.hasMore
    selected.value = null
  } catch (error) {
    handleError(error)
  } finally { busy.value = false }
}

async function signIn() {
  if (busy.value) return
  errorKey.value = ''
  busy.value = true
  try {
    staff.value = await $fetch<StaffSession>('/api/forge/admin/session', {
      method: 'POST', body: { email: email.value, password: password.value },
    })
    password.value = ''
  } catch (error) { handleError(error) } finally { password.value = ''; busy.value = false }
  if (staff.value) await selectInitialTab()
}

async function selectInitialTab() {
  if (!staff.value?.mfaVerified) return
  inbox.value = availableTabs.value[0] || 'security'
  if (inbox.value === 'quotes') { void loadAssignees(); await loadRecords() }
}
async function updateStaff(value: StaffSession) {
  const justVerified = !staff.value?.mfaVerified && value.mfaVerified
  staff.value = value
  if (justVerified) await selectInitialTab()
}
async function requestRecovery() {
  if (busy.value) return
  busy.value = true; errorKey.value = ''; message.value = ''
  try { await $fetch('/api/forge/admin/recovery/request', { method: 'POST', body: { email: email.value } }); message.value = t('staffSecurity.recoverySent') }
  catch (error) { errorKey.value = (error as { statusCode?: number }).statusCode === 503 ? 'staffSecurity.emailDisabled' : 'inquiryAdmin.requestError' }
  finally { busy.value = false }
}

async function signOut() {
  try {
    await $fetch('/api/forge/admin/session', { method: 'DELETE' })
    staff.value = null
    records.value = []
    selected.value = null
    errorKey.value = ''
  } catch (error) { handleError(error) }
}

async function save(update: LeadWorkflowUpdate) {
  if (!selected.value || busy.value || !allowed('quotes', 'update')) return
  busy.value = true
  errorKey.value = ''
  message.value = ''
  try {
    const updated = await $fetch<InquiryRecord>(`/api/forge/admin/inquiries/${selected.value.id}`, {
      method: 'PATCH',
      body: { ...update, updated_at: selected.value.updated_at },
    })
    records.value = records.value.map(record => record.id === updated.id ? updated : record)
    chooseRecord(updated)
    message.value = t('inquiryAdmin.saved')
    void summaryPanel.value?.load()
  } catch (error) { handleError(error) } finally { busy.value = false }
}

async function runExport() {
  if (exporting.value) return
  exporting.value = true
  errorKey.value = ''
  try { errorKey.value = await exportCsv(filters.value) } finally { exporting.value = false }
}

function overdue(record: InquiryRecord) { return isOverdue(record, inquiryTerminalStatuses) }

async function download(id: string) {
  if (!selected.value || busy.value || !allowed('quotes', 'download')) return
  busy.value = true
  errorKey.value = ''
  try {
    const result = await $fetch<{ url: string }>(`/api/forge/admin/inquiries/${selected.value.id}/documents/${id}`)
    window.location.assign(result.url)
  } catch (error) { handleError(error) } finally { busy.value = false }
}

async function cleanup() {
  if (staff.value?.role !== 'admin' || busy.value || !window.confirm(t('inquiryAdmin.cleanupConfirm'))) return
  busy.value = true
  errorKey.value = ''
  try {
    const result = await $fetch<{ removed: number }>('/api/forge/admin/cleanup', { method: 'POST' })
    message.value = t('inquiryAdmin.cleanupResult', { count: result.removed })
  } catch (error) { handleError(error) } finally { busy.value = false }
}

function applyFilters() {
  page.value = 0
  void loadRecords()
}

function changePage(delta: number) {
  page.value += delta
  void loadRecords()
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat(language.value === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

onMounted(async () => {
  if (!enabled.value) { checking.value = false; return }
  try {
    staff.value = await $fetch<StaffSession>('/api/forge/admin/session')
    await selectInitialTab()
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode !== 401) handleError(error)
  } finally { checking.value = false }
})
</script>

<template>
  <div class="min-h-screen bg-[#17191C] text-[#F5F5F2]">
    <header class="border-b border-[#383D43] bg-[#22252A]">
      <div class="max-w-[1600px] mx-auto px-5 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink :to="localePath('/')" class="flex items-center gap-3">
          <span class="w-9 h-9 grid place-items-center border border-[#FF641E] text-[#FF641E] font-display text-2xl font-bold">F</span>
          <span class="font-display font-bold text-xl tracking-wide">FORGE ENGINEERING</span>
        </NuxtLink>
        <div class="flex items-center gap-3 text-xs">
          <NuxtLink :to="switchLocalePath('hu')" class="px-2 py-1 border border-[#383D43]" :class="language === 'hu' ? 'bg-[#F5F5F2] text-[#17191C]' : ''">HU</NuxtLink>
          <NuxtLink :to="switchLocalePath('en')" class="px-2 py-1 border border-[#383D43]" :class="language === 'en' ? 'bg-[#F5F5F2] text-[#17191C]' : ''">EN</NuxtLink>
          <button v-if="staff" type="button" class="inline-flex items-center gap-2 text-[#D4D5D0] hover:text-[#FF641E]" @click="confirmSignOut">
            <LogOut class="w-4 h-4" aria-hidden="true" />{{ t('inquiryAdmin.signOut') }}
          </button>
        </div>
      </div>
    </header>

    <dialog ref="signOutDialog" aria-labelledby="signout-title" class="m-auto w-[min(90vw,420px)] bg-[#22252A] border border-[#555B63] text-[#F5F5F2] p-6 backdrop:bg-black/70">
      <h2 id="signout-title" class="font-display text-3xl font-bold mb-3">{{ t('logout.title') }}</h2>
      <p class="text-sm text-[#D4D5D0] mb-6">{{ t('logout.message') }}</p>
      <div class="flex flex-wrap justify-end gap-3"><button type="button" autofocus class="forge-btn-secondary-dark" @click="signOutDialog?.close()">{{ t('logout.cancel') }}</button><button type="button" class="forge-btn-primary" @click="finishSignOut">{{ t('logout.confirm') }}</button></div>
    </dialog>

    <main id="main-content" class="max-w-[1600px] mx-auto px-5 lg:px-10 py-10 lg:py-14">
      <div v-if="!enabled || checking || !staff" class="max-w-lg mx-auto mt-10 border border-[#383D43] bg-[#22252A] p-6 sm:p-9">
        <ShieldCheck class="w-8 h-8 text-[#FF641E] mb-5" aria-hidden="true" />
        <h1 class="font-display text-4xl font-bold uppercase mb-3">{{ t('inquiryAdmin.title') }}</h1>
        <p v-if="!enabled" class="text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.disabled') }}</p>
        <p v-else-if="checking" role="status" class="text-sm">{{ t('inquiryAdmin.loading') }}</p>
        <form v-else class="space-y-5" @submit.prevent="recovery ? requestRecovery() : signIn()">
          <p class="text-sm text-[#A2A8B0]">{{ t('inquiryAdmin.loginHint') }}</p>
          <label class="block text-xs font-mono-tech uppercase">
            {{ t('inquiryAdmin.email') }}
            <input v-model="email" type="email" required autocomplete="username" maxlength="254" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm normal-case">
          </label>
          <label v-if="!recovery" class="block text-xs font-mono-tech uppercase">
            {{ t('inquiryAdmin.password') }}
            <input v-model="password" type="password" required autocomplete="current-password" maxlength="1024" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm normal-case">
          </label>
          <button type="submit" class="forge-btn-primary w-full disabled:opacity-50" :disabled="busy">{{ t(busy ? 'inquiryAdmin.loading' : recovery ? 'staffSecurity.sendRecovery' : 'inquiryAdmin.signIn') }}</button>
          <button type="button" class="text-[#FF8A52] text-sm underline" @click="recovery = !recovery; errorKey = ''; message = ''; password = ''">{{ t(recovery ? 'inquiryAdmin.signIn' : 'staffSecurity.forgotPassword') }}</button>
        </form>
        <p v-if="errorKey" role="alert" class="mt-4 p-3 border border-[#FF641E] text-[#FF8A52] text-sm">{{ t(errorKey) }}</p>
        <p v-if="message" role="status" class="mt-4 text-sm text-[#9CE3B9]">{{ message }}</p>
      </div>

      <AdminStaffMfa v-else-if="!staff.mfaVerified" :staff="staff" class="mx-auto" @updated="updateStaff" @signed-out="clearStaff" />

      <div v-else class="space-y-6">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[#383D43] pb-5">
          <div>
            <p class="text-xs font-mono-tech text-[#A2A8B0] mb-2">{{ staff.email }} · {{ t(`staffSecurity.roles.${staff.role}`) }}</p>
            <h1 class="text-4xl sm:text-5xl font-display font-bold uppercase">{{ t('inquiryAdmin.title') }}</h1>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button v-if="staff.role === 'admin'" type="button" :disabled="busy" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50" @click="cleanup">{{ t('inquiryAdmin.cleanup') }}</button>
            <button v-if="inbox === 'quotes'" type="button" :disabled="busy" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50" @click="loadRecords">
              <RefreshCw class="w-4 h-4" aria-hidden="true" />{{ t('inquiryAdmin.refresh') }}
            </button>
          </div>
        </div>
        <p v-if="errorKey" role="alert" class="p-3 border border-[#FF641E] text-[#FF8A52]">{{ t(errorKey) }}</p>
        <p v-if="message" role="status" class="p-3 border border-[#74C799] text-[#9CE3B9]">{{ message }}</p>
        <AdminInboxSummary v-if="availableTabs.some(tab => tab === 'quotes' || tab === 'contact' || tab === 'career')" ref="summaryPanel" @unauthorized="clearStaff" />
        <nav :aria-label="t('submissions.inboxes')" class="flex flex-wrap gap-2">
          <button v-for="item in availableTabs" :key="item" type="button" :aria-pressed="inbox === item" :disabled="busy" class="px-4 py-2 border font-mono-tech text-xs uppercase" :class="inbox === item ? 'bg-[#FF641E] border-[#FF641E] text-[#17191C]' : 'border-[#383D43] text-[#F5F5F2]'" @click="inbox = item">{{ t(tabLabel(item)) }}</button>
        </nav>
        <AdminStaffMfa v-if="inbox === 'security'" :staff="staff" @updated="updateStaff" @signed-out="clearStaff" />
        <AdminStaffManagement v-else-if="inbox === 'management' && staff.role === 'admin'" :user-id="staff.id" />
        <AdminPrivacyRequests v-else-if="inbox === 'privacy' && staff.role === 'admin'" @unauthorized="clearStaff" />
        <AdminContentManager v-else-if="inbox === 'content' && canEditContent(staff.role)" :can-publish="canPublishContent(staff.role)" :is-admin="staff.role === 'admin'" @unauthorized="clearStaff" />
        <AdminSubmissionInbox v-else-if="inbox === 'contact' || inbox === 'career'" :key="inbox" :kind="inbox" :can-update="allowed(inbox, 'update')" :can-download="allowed(inbox, 'download')" :can-export="allowed(inbox, 'export')" @unauthorized="clearStaff" @changed="summaryPanel?.load()" />
        <div v-else-if="inbox === 'quotes' && allowed('quotes', 'read')" class="grid lg:grid-cols-12 gap-6 items-start">
          <section aria-label="Inquiries" class="lg:col-span-6 xl:col-span-5 border border-[#383D43] bg-[#22252A]">
            <div class="p-4 border-b border-[#383D43]">
              <h2 class="font-display text-2xl font-bold">{{ t('inquiryAdmin.inquiries') }}</h2>
            </div>
            <AdminInboxFilters v-model="filters" :statuses="inquiryStatuses" status-key="inquiryAdmin.statuses" :assignees="assignees" :busy="busy" :can-export="allowed('quotes', 'export')" :exporting="exporting" @apply="applyFilters" @export="runExport" />
            <p v-if="busy && !records.length" role="status" class="p-5 text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.loading') }}</p>
            <p v-else-if="!records.length" class="p-5 text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.empty') }}</p>
            <ul v-else class="divide-y divide-[#383D43]">
              <li v-for="record in records" :key="record.id">
                <button type="button" :aria-pressed="selected?.id === record.id" :disabled="busy" class="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-[#17191C]" :class="selected?.id === record.id ? 'bg-[#17191C] border-l-2 border-[#FF641E]' : 'border-l-2 border-transparent'" @click="chooseRecord(record)">
                  <div class="min-w-0">
                    <p class="font-mono-tech text-xs text-[#FF8A52]">{{ record.reference }}</p>
                    <p class="font-semibold mt-1 break-words">{{ record.payload.contact.companyName }}</p>
                    <p class="text-xs text-[#A2A8B0] mt-1 break-words">{{ record.payload.location }} · {{ dateLabel(record.submitted_at) }}</p>
                    <p class="text-xs text-[#A2A8B0] break-all">{{ assigneeEmail(record.assignee_id) || t('leads.noAssignee') }}</p>
                  </div>
                  <span class="shrink-0 flex flex-col items-end gap-1">
                    <span class="border px-2 py-1 font-mono-tech text-[10px] uppercase" :class="statusClass[record.status]">{{ t(`inquiryAdmin.statuses.${record.status}`) }}</span>
                    <span v-if="record.priority === 'high' || record.priority === 'urgent'" class="text-[10px] uppercase" :class="record.priority === 'urgent' ? 'text-[#F0A7A7]' : 'text-[#E6C16B]'">{{ t(`leads.priorities.${record.priority}`) }}</span>
                    <span v-if="overdue(record)" class="text-[10px] uppercase text-[#F0A7A7]">{{ t('leads.overdueBadge') }}</span>
                  </span>
                </button>
              </li>
            </ul>
            <div class="flex items-center justify-between p-4 border-t border-[#383D43]">
              <button type="button" :disabled="page === 0 || busy" class="p-2 border border-[#383D43] disabled:opacity-30" :aria-label="t('inquiryAdmin.previous')" @click="changePage(-1)"><ArrowLeft class="w-4 h-4" /></button>
              <span class="text-xs font-mono-tech">{{ t('inquiryAdmin.page', { page: page + 1 }) }}</span>
              <button type="button" :disabled="!hasMore || busy" class="p-2 border border-[#383D43] disabled:opacity-30" :aria-label="t('inquiryAdmin.next')" @click="changePage(1)"><ArrowRight class="w-4 h-4" /></button>
            </div>
          </section>

          <section class="lg:col-span-6 xl:col-span-7 border border-[#383D43] bg-[#22252A] p-5 sm:p-7">
            <p v-if="!selected" class="text-[#A2A8B0] text-sm">{{ t('inquiryAdmin.select') }}</p>
            <div v-else class="space-y-6">
              <div>
                <p class="font-mono-tech text-[#FF8A52] text-xs">{{ selected.reference }}</p>
                <h2 class="font-display text-3xl font-bold break-words">{{ selected.payload.contact.companyName }}</h2>
                <p class="text-[#A2A8B0] text-xs">{{ dateLabel(selected.submitted_at) }} · {{ selected.locale.toUpperCase() }}<template v-if="selected.follow_up_at"> · <span :class="overdue(selected) ? 'text-[#F0A7A7]' : ''">{{ t('leads.followUpOn', { date: dateLabel(selected.follow_up_at) }) }}</span></template></p>
              </div>
              <dl class="grid sm:grid-cols-2 gap-4 border-y border-[#383D43] py-5 text-sm">
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.contact.contactName') }}</dt><dd class="break-words">{{ selected.payload.contact.contactName }} · {{ selected.payload.contact.role }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.contact.email') }}</dt><dd class="break-all"><a class="text-[#FF8A52] underline" :href="`mailto:${selected.payload.contact.email}`">{{ selected.payload.contact.email }}</a></dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.contact.phone') }}</dt><dd><a :href="`tel:${selected.payload.contact.phone}`">{{ selected.payload.contact.phone }}</a></dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.summary.projectType') }}</dt><dd>{{ t(`quote.projectTypes.${selected.payload.projectType}.title`) }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.fields.location') }}</dt><dd class="break-words">{{ selected.payload.location }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.fields.floorArea') }}</dt><dd>{{ selected.payload.floorArea ? formatAreaSqm(selected.payload.floorArea, language) : '–' }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.fields.siteArea') }}</dt><dd>{{ selected.payload.siteArea ? formatAreaSqm(selected.payload.siteArea, language) : '–' }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.fields.currentStatus') }}</dt><dd>{{ t(`quote.currentStatuses.${selected.payload.currentStatus}`) }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('quote.summary.timing') }}</dt><dd>{{ selected.payload.plannedStart }} → {{ selected.payload.targetCompletion }}</dd></div>
                <div><dt class="text-[#A2A8B0] text-xs">{{ t('inquiryLive.budgetBand') }}</dt><dd>{{ t(`inquiryLive.budgetBands.${selected.payload.budgetBand}`) }}</dd></div>
                <div class="sm:col-span-2"><dt class="text-[#A2A8B0] text-xs">{{ t('quote.summary.services') }}</dt><dd>{{ selected.payload.services.map(service => t(`quote.servicesList.${service}`)).join(', ') }}</dd></div>
                <div class="sm:col-span-2"><dt class="text-[#A2A8B0] text-xs">{{ t('quote.summary.readiness') }}</dt><dd>{{ t(`quote.readinessStages.${selected.payload.readiness}.title`) }}</dd></div>
                <div class="sm:col-span-2"><dt class="text-[#A2A8B0] text-xs">{{ t('quote.contact.notes') }}</dt><dd class="whitespace-pre-wrap break-words">{{ selected.payload.contact.notes || '–' }}</dd></div>
              </dl>
              <div>
                <h3 class="font-display text-xl font-bold mb-2">{{ t('inquiryLive.attachedTitle') }}</h3>
                <p v-if="!selected.documents.length" class="text-sm text-[#A2A8B0]">{{ t('inquiryLive.emptyList') }}</p>
                <template v-else>
                  <p class="text-xs text-[#E6C16B] mb-3">{{ t('inquiryAdmin.unscanned') }}</p>
                  <ul class="space-y-2">
                    <li v-for="doc in selected.documents" :key="doc.id" class="flex items-center justify-between gap-3 border border-[#383D43] p-3">
                      <span class="min-w-0 text-sm break-all">{{ doc.name }} <span class="block text-xs text-[#A2A8B0]">{{ formatFileSize(doc.sizeBytes, language) }}</span></span>
                      <button v-if="allowed('quotes', 'download')" type="button" class="shrink-0 border border-[#383D43] p-2 hover:border-[#FF641E]" :disabled="busy" :aria-label="`${t('inquiryAdmin.download')} ${doc.name}`" @click="download(doc.id)"><ArrowDownToLine class="w-4 h-4" /></button>
                    </li>
                  </ul>
                </template>
              </div>
              <AdminLeadWorkflow v-if="allowed('quotes', 'update')" :record="selected" :statuses="inquiryStatuses" status-key="inquiryAdmin.statuses" :assignees="assignees" :busy="busy" @save="save" />
              <AdminActivityLog area="quotes" :record-id="selected.id" :can-update="allowed('quotes', 'update')" status-key="inquiryAdmin.statuses" :version="selected.updated_at" @unauthorized="clearStaff" />
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
