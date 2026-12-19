<script setup lang="ts">
import type { StaffArea } from '~/types/staff'
import type { InboxSummary } from '~/types/leads'

const emit = defineEmits<{ unauthorized: [] }>()
const { t } = useI18n()
const summary = ref<InboxSummary | null>(null)
const failed = ref(false)
const labels: Record<StaffArea, string> = { quotes: 'inquiryAdmin.inquiries', contact: 'submissions.contactInbox', career: 'submissions.careerInbox' }
const metrics = ['open', 'new', 'overdue', 'unassigned', 'last7Days'] as const

async function load() {
  failed.value = false
  try { summary.value = await $fetch<InboxSummary>('/api/forge/admin/summary') }
  catch (cause) {
    const code = (cause as { statusCode?: number }).statusCode
    if (code === 401 || code === 403) emit('unauthorized')
    else failed.value = true
  }
}
function conversion(won = 0, lost = 0) {
  return won + lost ? `${Math.round((won / (won + lost)) * 100)}%` : '–'
}
defineExpose({ load })
onMounted(load)
</script>

<template>
  <section v-if="summary" :aria-label="t('leads.summaryTitle')" class="space-y-3">
    <h2 class="sr-only">{{ t('leads.summaryTitle') }}</h2>
    <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <div v-for="(area, key) in summary.areas" :key="key" class="border border-[#383D43] bg-[#22252A] p-4">
        <h3 class="font-mono-tech text-xs uppercase text-[#FF8A52] mb-3">{{ t(labels[key as StaffArea]) }}</h3>
        <dl class="grid grid-cols-3 gap-2 text-sm">
          <div v-for="metric in metrics" :key="metric" :class="metric === 'overdue' && area!.overdue ? 'text-[#F0A7A7]' : ''">
            <dt class="text-[11px] text-[#A2A8B0] leading-tight">{{ t(`leads.${metric}`) }}</dt>
            <dd class="font-display text-2xl font-bold">{{ area![metric] }}</dd>
          </div>
          <div v-if="key === 'quotes'">
            <dt class="text-[11px] text-[#A2A8B0] leading-tight">{{ t('leads.conversion') }}</dt>
            <dd class="font-display text-2xl font-bold" :title="t('leads.conversionHint', { won: area!.won ?? 0, lost: area!.lost ?? 0 })">{{ conversion(area!.won, area!.lost) }}</dd>
          </div>
        </dl>
      </div>
      <div v-if="summary.email" class="border border-[#383D43] bg-[#22252A] p-4">
        <h3 class="font-mono-tech text-xs uppercase text-[#FF8A52] mb-3">{{ t('leads.emailTitle') }}</h3>
        <p v-if="!summary.emailEnabled" class="text-sm text-[#A2A8B0]">{{ t('leads.emailDisabled') }}</p>
        <template v-else>
          <dl class="grid grid-cols-2 gap-2 text-sm">
            <div><dt class="text-[11px] text-[#A2A8B0]">{{ t('leads.emailPending') }}</dt><dd class="font-display text-2xl font-bold">{{ summary.email.pending }}</dd></div>
            <div><dt class="text-[11px] text-[#A2A8B0]">{{ t('leads.emailRetrying') }}</dt><dd class="font-display text-2xl font-bold">{{ summary.email.retrying }}</dd></div>
            <div :class="summary.email.dead ? 'text-[#F0A7A7]' : ''"><dt class="text-[11px] text-[#A2A8B0]">{{ t('leads.emailDead') }}</dt><dd class="font-display text-2xl font-bold">{{ summary.email.dead }}</dd></div>
            <div><dt class="text-[11px] text-[#A2A8B0]">{{ t('leads.emailSent') }}</dt><dd class="font-display text-2xl font-bold">{{ summary.email.sent7Days }}</dd></div>
          </dl>
          <p v-if="summary.email.dead" role="alert" class="mt-3 text-xs text-[#F0A7A7]">{{ t('leads.emailDeadAlert') }}</p>
        </template>
      </div>
    </div>
  </section>
  <p v-else-if="failed" class="text-sm text-[#A2A8B0]">{{ t('inquiryAdmin.requestError') }}</p>
</template>
