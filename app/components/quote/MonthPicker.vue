<script setup lang="ts">
import { CalendarDays, ChevronLeft, ChevronRight } from '@lucide/vue'
const props = defineProps<{ id: string; invalid?: boolean }>()
const model = defineModel<string>({ required: true })
const { locale, t } = useI18n()
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const year = ref(new Date().getFullYear())
const opened = ref(false)
const months = computed(() => Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1).padStart(2, '0'),
  label: new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, i, 1))),
  full: new Intl.DateTimeFormat(locale.value === 'hu' ? 'hu-HU' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, i, 1))),
})))
function toggle() {
  if (!opened.value) {
    const value = Number(model.value.slice(0, 4))
    year.value = value >= 1900 && value <= 2200 ? value : new Date().getFullYear()
  }
  opened.value = !opened.value
}
function choose(month: string) {
  model.value = `${year.value}-${month}`
  opened.value = false
  trigger.value?.focus()
}
function close() { opened.value = false }
function escape() { close(); trigger.value?.focus() }
function outside(event: PointerEvent) { if (root.value && !root.value.contains(event.target as Node)) close() }
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <div ref="root" class="relative" @keydown.esc.stop="escape">
    <div class="flex items-stretch bg-[#17191C] border border-[#383D43] focus-within:border-[#FF641E]">
      <input :id="props.id" v-model="model" type="text" placeholder="YYYY-MM" maxlength="7" :aria-invalid="props.invalid || undefined" class="min-w-0 flex-1 bg-transparent px-3.5 py-3 text-[#F5F5F2] text-sm font-mono-tech outline-none">
      <button ref="trigger" type="button" class="w-12 grid place-items-center border-l border-[#383D43] text-[#FF8A52] hover:bg-[#2B2F35] focus-visible:outline-2 focus-visible:outline-[#FF641E]" :aria-label="t('monthPicker.open')" :aria-expanded="opened" :aria-controls="props.id + '-calendar'" @click="toggle"><CalendarDays class="w-5 h-5" aria-hidden="true" /></button>
    </div>
    <div v-if="opened" :id="props.id + '-calendar'" class="absolute z-30 left-0 right-0 mt-2 border border-[#555B63] bg-[#22252A] shadow-xl p-3 sm:p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <button type="button" :disabled="year <= 1900" :aria-label="t('monthPicker.previous')" class="grid place-items-center w-10 h-10 border border-[#383D43] hover:border-[#FF641E] disabled:opacity-30" @click="year--"><ChevronLeft class="w-5 h-5" /></button>
        <span class="font-display text-2xl font-bold text-[#F5F5F2]" aria-live="polite">{{ year }}</span>
        <button type="button" :disabled="year >= 2200" :aria-label="t('monthPicker.next')" class="grid place-items-center w-10 h-10 border border-[#383D43] hover:border-[#FF641E] disabled:opacity-30" @click="year++"><ChevronRight class="w-5 h-5" /></button>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <button v-for="month in months" :key="month.value" type="button" :aria-label="month.full + ' ' + year" :aria-pressed="model === year + '-' + month.value" class="py-2.5 px-1 text-sm font-semibold border transition-colors focus-visible:outline-2 focus-visible:outline-[#FF641E]" :class="model === year + '-' + month.value ? 'bg-[#FF641E] border-[#FF641E] text-[#17191C]' : 'bg-[#17191C] border-[#383D43] text-[#F5F5F2] hover:border-[#FF641E]'" @click="choose(month.value)">{{ month.label }}</button>
      </div>
    </div>
  </div>
</template>
