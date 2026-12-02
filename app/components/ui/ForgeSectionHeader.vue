<script setup lang="ts">
/**
 * Szabványos ipari szakaszfejléc technikai kóddal, nagybetűs címsorral és opcionális alcímmel.
 */
interface Props {
  eyebrow: string
  title: string
  subtitle?: string
  theme?: 'dark' | 'light'
  as?: 'h1' | 'h2' | 'h3'
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: undefined,
  theme: 'dark',
  as: 'h2',
})

const isLight = computed(() => props.theme === 'light')
</script>

<template>
  <div class="mb-10 lg:mb-12">
    <div class="flex items-center gap-3 mb-3">
      <span class="inline-block w-2.5 h-2.5 bg-[#FF641E] shrink-0" aria-hidden="true" />
      <p
        class="font-mono-tech text-xs font-semibold tracking-[0.14em] uppercase"
        :class="isLight ? 'text-[#52575E]' : 'text-[#A2A8B0]'"
      >
        {{ eyebrow }}
      </p>
    </div>

    <component
      :is="as"
      class="font-display font-bold uppercase tracking-tight leading-[0.96]"
      :class="[
        as === 'h1' ? 'text-4xl sm:text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl lg:text-5xl',
        isLight ? 'text-[#181A1D]' : 'text-[#F5F5F2]',
      ]"
    >
      {{ title }}
    </component>

    <p
      v-if="subtitle"
      class="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed"
      :class="isLight ? 'text-[#43474D]' : 'text-[#B4BAC2]'"
    >
      {{ subtitle }}
    </p>
  </div>
</template>
