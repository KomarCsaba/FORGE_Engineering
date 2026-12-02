<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const handleError = () => clearError({ redirect: '/hu' })
</script>

<template>
  <div class="min-h-screen bg-[#17191C] text-[#F5F5F2] forge-grid-dark flex items-center justify-center p-6">
    <div class="max-w-lg w-full border border-[#383D43] bg-[#22252A] p-8 space-y-6">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 bg-[#FF641E]" aria-hidden="true" />
        <span class="font-mono-tech text-xs uppercase tracking-widest text-[#FF641E]">
          SYSTEM // HTTP {{ error.statusCode || 404 }}
        </span>
      </div>
      <h1 class="font-display text-5xl font-bold uppercase text-[#F5F5F2]">
        {{ error.statusCode === 404 ? '404 // NOT FOUND' : 'SYSTEM NOTICE' }}
      </h1>
      <p class="text-sm text-[#D4D5D0] leading-relaxed">
        {{ error.statusMessage || 'A keresett műszaki oldal nem található.' }}
      </p>
      <button type="button" class="forge-btn-primary" @click="handleError">
        FORGE // HOME (/HU)
      </button>
    </div>
  </div>
</template>
