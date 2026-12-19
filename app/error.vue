<script setup lang="ts">
import type { NuxtError } from '#app'
import { ArrowLeft, ArrowUpRight, RefreshCw } from '@lucide/vue'

const props = defineProps<{
  error: NuxtError
}>()

const requestUrl = useRequestURL()

const currentLocale = computed<'hu' | 'en'>(() =>
  /^\/en(?:\/|$)/i.test(requestUrl.pathname) ? 'en' : 'hu',
)

const statusCode = computed(() => props.error.statusCode || 404)
const isNotFound = computed(() => statusCode.value === 404)
const isUnavailable = computed(() => statusCode.value === 503)

const copy = computed(() => {
  if (currentLocale.value === 'en') {
    return {
      eyebrow: `SYSTEM // HTTP ${statusCode.value}`,
      heading: isNotFound.value
        ? '404 // PAGE NOT FOUND'
        : isUnavailable.value
          ? '503 // TEMPORARILY UNAVAILABLE'
          : `${statusCode.value} // SYSTEM NOTICE`,
      description: isNotFound.value
        ? 'The requested page or technical record could not be found, or its URL has changed.'
        : isUnavailable.value
          ? 'The service is temporarily undergoing maintenance. Please retry shortly or use our direct contact channels.'
          : 'An unexpected error prevented this view from loading cleanly. No submitted form data was sent externally.',
      homeCta: 'Back to Home (/en)',
      retryCta: 'Try again',
      projectsCta: 'Reference Projects',
      servicesCta: 'Services',
      contactCta: 'Contact',
      linksLabel: 'Safe recovery destinations',
    }
  }

  return {
    eyebrow: `SYSTEM // HTTP ${statusCode.value}`,
    heading: isNotFound.value
      ? '404 // AZ OLDAL NEM TALÁLHATÓ'
      : isUnavailable.value
        ? '503 // ÁTMENETI KARBANTARTÁS'
        : `${statusCode.value} // RENDSZERÉRTESÍTÉS`,
    description: isNotFound.value
      ? 'A keresett oldal vagy műszaki adatlap nem található, illetve megváltozott az elérési útja.'
      : isUnavailable.value
        ? 'A szolgáltatás jelenleg karbantartás alatt áll. Próbálja újra rövidesen, vagy használja közvetlen elérhetőségeinket.'
        : 'Váratlan hiba történt a nézet betöltése közben. Külső adatátvitel nem történt.',
    homeCta: 'Vissza a főoldalra (/hu)',
    retryCta: 'Újrapróbálás',
    projectsCta: 'Referencia-projektek',
    servicesCta: 'Szolgáltatások',
    contactCta: 'Kapcsolat',
    linksLabel: 'Biztonságos navigációs útvonalak',
  }
})

useHead(() => ({
  htmlAttrs: { lang: currentLocale.value },
  title: `${copy.value.heading} — FORGE Engineering`,
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
}))

const handleGoHome = () => clearError({ redirect: `/${currentLocale.value}` })
const handleNavigate = (path: string) => clearError({ redirect: `/${currentLocale.value}${path}` })
const handleRetry = () => clearError({ redirect: requestUrl.pathname + requestUrl.search })
</script>

<template>
  <div class="min-h-screen bg-[#17191C] text-[#F5F5F2] forge-grid-dark flex items-center justify-center p-6">
    <main class="max-w-xl w-full border border-[#383D43] bg-[#22252A] p-7 sm:p-9 space-y-6">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 bg-[#FF641E]" aria-hidden="true" />
        <span class="font-mono-tech text-xs uppercase tracking-widest text-[#FF641E]">
          {{ copy.eyebrow }}
        </span>
      </div>

      <h1 class="font-display text-4xl sm:text-5xl font-bold uppercase text-[#F5F5F2] leading-[0.98]">
        {{ copy.heading }}
      </h1>

      <p class="text-sm sm:text-base text-[#D4D5D0] leading-relaxed">
        {{ copy.description }}
      </p>

      <div class="flex flex-wrap gap-3 pt-2">
        <button type="button" class="forge-btn-primary" @click="handleGoHome">
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span>{{ copy.homeCta }}</span>
        </button>

        <button v-if="!isNotFound" type="button" class="forge-btn-secondary-dark" @click="handleRetry">
          <RefreshCw class="w-4 h-4" aria-hidden="true" />
          <span>{{ copy.retryCta }}</span>
        </button>
      </div>

      <nav :aria-label="copy.linksLabel" class="pt-5 border-t border-[#383D43]">
        <p class="font-mono-tech text-[11px] uppercase tracking-wider text-[#A2A8B0] mb-3">
          {{ copy.linksLabel }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-3 py-1.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#F5F5F2] inline-flex items-center gap-1.5"
            @click="handleNavigate('/projects')"
          >
            <span>{{ copy.projectsCta }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="px-3 py-1.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#F5F5F2] inline-flex items-center gap-1.5"
            @click="handleNavigate('/services')"
          >
            <span>{{ copy.servicesCta }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="px-3 py-1.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#F5F5F2] inline-flex items-center gap-1.5"
            @click="handleNavigate('/contact')"
          >
            <span>{{ copy.contactCta }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </main>
  </div>
</template>
