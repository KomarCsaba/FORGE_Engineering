<script setup lang="ts">
import { fromLocalDateTimeInput, leadPriorities, toLocalDateTimeInput, type LeadAssignee, type LeadFields, type LeadPriority, type LeadWorkflowUpdate } from '~/types/leads'

const props = defineProps<{
  record: LeadFields & { id: string; status: string; staff_notes: string }
  statuses: readonly string[]
  statusKey: string
  assignees: LeadAssignee[]
  busy: boolean
}>()
const emit = defineEmits<{ save: [update: LeadWorkflowUpdate] }>()
const { t } = useI18n()
const status = ref('')
const priority = ref<LeadPriority>('normal')
const assignee = ref('')
const followUp = ref('')
const notes = ref('')

watch(() => [props.record.id, props.record.status, props.record.staff_notes, props.record.priority, props.record.assignee_id, props.record.follow_up_at], () => {
  status.value = props.record.status
  priority.value = props.record.priority ?? 'normal'
  assignee.value = props.record.assignee_id ?? ''
  followUp.value = toLocalDateTimeInput(props.record.follow_up_at)
  notes.value = props.record.staff_notes
}, { immediate: true })

function submit() {
  emit('save', { status: status.value, priority: priority.value, assignee_id: assignee.value || null, follow_up_at: fromLocalDateTimeInput(followUp.value), staff_notes: notes.value })
}
</script>

<template>
  <form class="space-y-4 border-t border-[#383D43] pt-5" @submit.prevent="submit">
    <div class="grid sm:grid-cols-2 gap-4">
      <label class="block text-xs font-mono-tech uppercase">{{ t('inquiryAdmin.status') }}
        <select v-model="status" :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm"><option v-for="s in statuses" :key="s" :value="s">{{ t(`${statusKey}.${s}`) }}</option></select>
      </label>
      <label class="block text-xs font-mono-tech uppercase">{{ t('leads.priority') }}
        <select v-model="priority" :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm"><option v-for="p in leadPriorities" :key="p" :value="p">{{ t(`leads.priorities.${p}`) }}</option></select>
      </label>
      <label class="block text-xs font-mono-tech uppercase">{{ t('leads.assignee') }}
        <select v-model="assignee" :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm normal-case">
          <option value="">{{ t('leads.noAssignee') }}</option>
          <option v-for="a in assignees" :key="a.user_id" :value="a.user_id">{{ a.email }}</option>
          <option v-if="assignee && !assignees.some(a => a.user_id === assignee)" :value="assignee">{{ t('leads.unknownActor') }}</option>
        </select>
      </label>
      <label class="block text-xs font-mono-tech uppercase">{{ t('leads.followUp') }}
        <span class="mt-2 flex gap-2"><input v-model="followUp" type="datetime-local" :disabled="busy" class="w-full bg-[#17191C] border border-[#383D43] p-3 text-sm"><button v-if="followUp" type="button" :disabled="busy" class="border border-[#383D43] px-3 normal-case" @click="followUp = ''">{{ t('leads.clear') }}</button></span>
        <span class="block mt-1 normal-case text-[#A2A8B0]">{{ t('leads.followUpHint') }}</span>
      </label>
    </div>
    <label class="block text-xs font-mono-tech uppercase">{{ t('inquiryAdmin.notes') }}
      <textarea v-model="notes" rows="4" maxlength="5000" :disabled="busy" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-3 text-sm normal-case" />
    </label>
    <button type="submit" class="forge-btn-primary disabled:opacity-50" :disabled="busy">{{ t('inquiryAdmin.save') }}</button>
  </form>
</template>
