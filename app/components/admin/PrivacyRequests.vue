<script setup lang="ts">
import type { ErasureResult, PersonRecord } from '~/types/privacy'

const emit = defineEmits<{ unauthorized: [] }>()
const { t, locale } = useI18n()
const email = ref('')
const searched = ref('')
const records = ref<PersonRecord[] | null>(null)
const confirmText = ref('')
const busy = ref(false)
const error = ref('')
const message = ref('')

function fail(cause: unknown) {
  const code = (cause as { statusCode?: number; status?: number }).statusCode ?? (cause as { status?: number }).status
  if (code === 401) emit('unauthorized')
  error.value = code === 429 ? 'inquiryLive.rateError' : code === 400 ? 'dataRequests.invalidEmail' : 'inquiryAdmin.requestError'
}

async function lookup() {
  if (busy.value) return
  busy.value = true; error.value = ''; message.value = ''; confirmText.value = ''
  try {
    records.value = await $fetch<PersonRecord[]>('/api/forge/admin/privacy/lookup', { method: 'POST', body: { email: email.value } })
    searched.value = email.value.trim().toLowerCase()
  } catch (cause) { records.value = null; fail(cause) } finally { busy.value = false }
}

async function exportData() {
  if (busy.value || !records.value?.length) return
  busy.value = true; error.value = ''; message.value = ''
  try {
    const response = await fetch('/api/forge/admin/privacy/export', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: searched.value }),
    })
    if (!response.ok) throw { status: response.status }
    const name = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') ?? '')?.[1] ?? 'personal-data.json'
    const link = document.createElement('a')
    link.href = URL.createObjectURL(await response.blob())
    link.download = name
    link.click()
    URL.revokeObjectURL(link.href)
    message.value = t('dataRequests.exported')
  } catch (cause) { fail(cause) } finally { busy.value = false }
}

async function erase() {
  if (busy.value || !records.value?.length || confirmText.value !== 'ERASE') return
  if (!window.confirm(t('dataRequests.eraseConfirm', { count: records.value.length, email: searched.value }))) return
  busy.value = true; error.value = ''; message.value = ''
  try {
    const result = await $fetch<ErasureResult>('/api/forge/admin/privacy/erase', {
      method: 'POST', body: { email: searched.value, ids: records.value.map(r => r.id), confirm: 'ERASE' },
    })
    message.value = t('dataRequests.erased', { references: result.references.join(', ') })
      + (result.pendingFiles ? ' ' + t('dataRequests.pendingFiles', { count: result.pendingFiles }) : '')
    records.value = []; confirmText.value = ''
  } catch (cause) { fail(cause) } finally { busy.value = false }
}

function typeLabel(record: PersonRecord) {
  return record.record_type === 'inquiry' ? t('inquiryAdmin.inquiries') : record.record_type === 'contact' ? t('submissions.contactInbox') : t('submissions.careerInbox')
}
function renderDate(value: string) { return new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'medium' }).format(new Date(value)) }
</script>

<template>
  <section class="border border-[#383D43] bg-[#22252A] p-5 sm:p-7 space-y-5" aria-labelledby="data-requests-title">
    <div>
      <h2 id="data-requests-title" class="font-display text-2xl uppercase">{{ t('dataRequests.title') }}</h2>
      <p class="text-sm text-[#A2A8B0] mt-2 max-w-3xl">{{ t('dataRequests.intro') }}</p>
    </div>
    <form class="flex flex-wrap gap-3 items-end" @submit.prevent="lookup">
      <label class="block text-sm"><span class="block mb-1">{{ t('dataRequests.email') }}</span>
        <input v-model="email" type="email" required maxlength="254" autocomplete="off" class="bg-[#17191C] border border-[#383D43] px-3 py-2 w-72 max-w-full">
      </label>
      <button type="submit" :disabled="busy" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50">{{ t('dataRequests.find') }}</button>
    </form>
    <p v-if="error" role="alert" class="border border-[#FF641E] p-3 text-[#FF8A52] text-sm">{{ t(error) }}</p>
    <p v-if="message" role="status" class="border border-[#74C799] p-3 text-[#9CE3B9] text-sm">{{ message }}</p>
    <template v-if="records">
      <p v-if="!records.length" class="text-sm text-[#A2A8B0]">{{ t('dataRequests.none') }}</p>
      <div v-else class="space-y-4">
        <ul class="divide-y divide-[#383D43] border border-[#383D43]">
          <li v-for="record in records" :key="record.id" class="p-3 text-sm flex flex-wrap gap-x-4 gap-y-1">
            <span class="font-mono-tech">{{ record.reference }}</span>
            <span>{{ typeLabel(record) }}</span>
            <span class="text-[#A2A8B0]">{{ record.state === 'draft' ? t('dataRequests.draft') : record.status }}</span>
            <span class="text-[#A2A8B0]">{{ renderDate(record.submitted_at ?? record.created_at) }}</span>
            <span v-if="record.documents" class="text-[#A2A8B0]">{{ t('dataRequests.documents', { count: record.documents }) }}</span>
          </li>
        </ul>
        <button type="button" :disabled="busy" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50" @click="exportData">{{ t('dataRequests.export') }}</button>
        <div class="border border-[#FF641E] p-4 space-y-3">
          <p class="text-sm">{{ t('dataRequests.eraseWarning') }}</p>
          <label class="block text-sm"><span class="block mb-1">{{ t('dataRequests.typeErase') }}</span>
            <input v-model="confirmText" type="text" autocomplete="off" spellcheck="false" class="bg-[#17191C] border border-[#383D43] px-3 py-2 w-40">
          </label>
          <button type="button" :disabled="busy || confirmText !== 'ERASE'" class="border border-[#FF641E] text-[#FF8A52] px-3 py-2 text-sm disabled:opacity-50" @click="erase">{{ t('dataRequests.erase', { count: records.length }) }}</button>
        </div>
      </div>
    </template>
  </section>
</template>
