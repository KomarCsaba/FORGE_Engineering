<script setup lang="ts">
import { Download, Search } from '@lucide/vue'
import { emptyInboxFilters, leadPriorities, type InboxFilters, type LeadAssignee } from '~/types/leads'
import { inboxSearchPattern } from '~/utils/leadSchema'

const props = defineProps<{ statuses: readonly string[]; statusKey: string; assignees: LeadAssignee[]; busy: boolean; canExport: boolean; exporting?: boolean }>()
const filters = defineModel<InboxFilters>({ required: true })
const emit = defineEmits<{ apply: []; export: [] }>()
const { t } = useI18n()
const searchInvalid = computed(() => !!filters.value.q.trim() && !inboxSearchPattern.test(filters.value.q.trim()))
const uid = useId()

function apply() { if (!searchInvalid.value) emit('apply') }
function reset() { filters.value = emptyInboxFilters(); emit('apply') }
</script>

<template>
  <form class="p-4 border-b border-[#383D43] space-y-3 text-xs" @submit.prevent="apply">
    <label class="block">
      <span class="font-mono-tech uppercase">{{ t('leads.search') }}</span>
      <span class="mt-1 flex items-center border border-[#383D43] bg-[#17191C]" :class="searchInvalid ? 'border-[#FF641E]' : ''">
        <Search class="w-4 h-4 mx-2 text-[#A2A8B0]" aria-hidden="true" />
        <input v-model="filters.q" type="search" maxlength="80" :placeholder="t('leads.searchPlaceholder')" :aria-invalid="searchInvalid" :aria-describedby="`${uid}-search`" class="w-full bg-transparent p-2 text-sm">
      </span>
      <span :id="`${uid}-search`" class="block mt-1" :class="searchInvalid ? 'text-[#FF8A52]' : 'text-[#A2A8B0]'">{{ t(searchInvalid ? 'leads.invalidSearch' : 'leads.searchHint') }}</span>
    </label>
    <div class="grid grid-cols-2 gap-2">
      <label>{{ t('inquiryAdmin.filter') }}
        <select v-model="filters.status" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2"><option value="">{{ t('inquiryAdmin.all') }}</option><option v-for="s in props.statuses" :key="s" :value="s">{{ t(`${props.statusKey}.${s}`) }}</option></select>
      </label>
      <label>{{ t('leads.priority') }}
        <select v-model="filters.priority" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2"><option value="">{{ t('leads.anyPriority') }}</option><option v-for="p in leadPriorities" :key="p" :value="p">{{ t(`leads.priorities.${p}`) }}</option></select>
      </label>
      <label class="col-span-2">{{ t('leads.assignee') }}
        <select v-model="filters.assignee" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2">
          <option value="">{{ t('leads.anyAssignee') }}</option><option value="me">{{ t('leads.me') }}</option><option value="unassigned">{{ t('leads.unassignedOption') }}</option>
          <option v-for="a in props.assignees" :key="a.user_id" :value="a.user_id">{{ a.email }}</option>
        </select>
      </label>
      <label>{{ t('leads.from') }}<input v-model="filters.from" type="date" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2"></label>
      <label>{{ t('leads.to') }}<input v-model="filters.to" type="date" :min="filters.from || undefined" class="mt-1 block w-full bg-[#17191C] border border-[#383D43] p-2"></label>
    </div>
    <label class="flex items-center gap-2"><input v-model="filters.overdue" type="checkbox">{{ t('leads.overdueOnly') }}</label>
    <div class="flex flex-wrap gap-2">
      <button type="submit" :disabled="props.busy || searchInvalid" class="forge-btn-primary !py-2 !px-3 disabled:opacity-50">{{ t('leads.apply') }}</button>
      <button type="button" :disabled="props.busy" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50" @click="reset">{{ t('leads.reset') }}</button>
      <button v-if="props.canExport" type="button" :disabled="props.busy || props.exporting || searchInvalid" :title="t('leads.exportHint')" class="forge-btn-secondary-dark !py-2 !px-3 disabled:opacity-50 ml-auto" @click="emit('export')"><Download class="w-4 h-4" aria-hidden="true" />{{ t(props.exporting ? 'leads.exporting' : 'leads.export') }}</button>
    </div>
    <p v-if="props.canExport" class="text-[#A2A8B0]">{{ t('leads.exportHint') }}</p>
  </form>
</template>
