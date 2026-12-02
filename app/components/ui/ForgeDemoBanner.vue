<script setup lang="ts">
import { Info } from 'lucide-vue-next'

/**
 * Egységes ipari figyelemfelhívó sáv a demonstrációs jelleg egyértelmű jelzésére.
 */
interface Props {
  text: string
  surface?: 'dark' | 'light'
}

withDefaults(defineProps<Props>(), {
  surface: 'dark',
})
</script>

<template>
  <div
    role="note"
    class="flex items-start gap-3 px-4 py-3 border text-xs sm:text-sm leading-relaxed"
    :class="
      surface === 'light'
        ? 'border-[#181A1D]/25 bg-[#D4D5D0]/45 text-[#181A1D]'
        : 'border-[#383D43] bg-[#22252A] text-[#D4D5D0]'
    "
  >
    <Info class="w-4 h-4 text-[#FF641E] shrink-0 mt-0.5" aria-hidden="true" />
    <p class="m-0">{{ text }}</p>
  </div>
</template>
