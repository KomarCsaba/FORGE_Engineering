<script setup lang="ts">
import { CheckSquare2, Clock, Compass } from 'lucide-vue-next'
import type { ProjectStatus } from '~/types/domain'

/**
 * Állapotjelző komponens: a színek mellett ikont és szöveges címkét is használ,
 * hogy az állapot színvak felhasználók számára is egyértelmű maradjon.
 */
interface Props {
  status: ProjectStatus
  surface?: 'dark' | 'light'
}

const props = withDefaults(defineProps<Props>(), {
  surface: 'dark',
})

const { t } = useI18n()

const iconComponent = computed(() => {
  switch (props.status) {
    case 'completed':
      return CheckSquare2
    case 'in_progress':
      return Clock
    case 'planned':
    default:
      return Compass
  }
})

const badgeClasses = computed(() => {
  if (props.surface === 'light') {
    switch (props.status) {
      case 'completed':
        return 'border-[#181A1D] bg-[#181A1D] text-[#F5F5F2]'
      case 'in_progress':
        return 'border-[#FF641E] bg-[#FF641E]/15 text-[#181A1D]'
      case 'planned':
      default:
        return 'border-[#777D84] bg-transparent text-[#181A1D]'
    }
  }

  switch (props.status) {
    case 'completed':
      return 'border-[#D4D5D0] bg-[#D4D5D0] text-[#17191C]'
    case 'in_progress':
      return 'border-[#FF641E] bg-[#FF641E]/15 text-[#FF8A52]'
    case 'planned':
    default:
      return 'border-[#777D84] bg-transparent text-[#D4D5D0]'
  }
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono-tech text-[11px] font-semibold uppercase tracking-[0.08em]"
    :class="badgeClasses"
  >
    <component :is="iconComponent" class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>{{ t(`status.${status}`) }}</span>
  </span>
</template>
