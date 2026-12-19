<script setup lang="ts">
import { ArrowUpRight, Globe, Menu, X } from '@lucide/vue'
import { trapFocusInContainer } from '~/utils/focusTrap'

/**
 * Fő vállalati navigációs fejléc: egyedi FORGE Engineering wordmark,
 * kontextusmegőrző HU/EN nyelvváltó és akadálymentes mobilmenü.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()

const isMobileMenuOpen = ref(false)
const mobileCloseBtnRef = ref<HTMLButtonElement | null>(null)
const mobileOpenBtnRef = ref<HTMLButtonElement | null>(null)
const mobileDrawerRef = ref<HTMLElement | null>(null)

const primaryNavLinks = computed(() => [
  { to: localePath('/services'), label: t('nav.services'), code: '01' },
  { to: localePath('/projects'), label: t('nav.projects'), code: '02' },
  { to: localePath('/engineering'), label: t('nav.engineering'), code: '03' },
  { to: localePath('/about'), label: t('nav.about'), code: '04' },
  { to: localePath('/contact'), label: t('nav.contact'), code: '05' },
])

const secondaryNavLinks = computed(() => [
  { to: localePath('/process'), label: t('nav.process') },
  { to: localePath('/sustainability'), label: t('nav.sustainability') },
  { to: localePath('/team'), label: t('nav.team') },
  { to: localePath('/careers'), label: t('nav.careers') },
  { to: localePath('/insights'), label: t('nav.insights') },
])

/**
 * A nyelvváltó megőrzi az aktuális útvonalat és az összes aktív query paramétert (pl. projektkatalógus-szűrők).
 */
function buildLocaleSwitchTarget(targetLocale: 'hu' | 'en') {
  const baseTarget = switchLocalePath(targetLocale) || `/${targetLocale}`
  return {
    path: baseTarget,
    query: route.query,
  }
}

function openMobileMenu() {
  isMobileMenuOpen.value = true
  nextTick(() => {
    mobileCloseBtnRef.value?.focus()
  })
}

function closeMobileMenu() {
  isMobileMenuOpen.value = false
  nextTick(() => {
    mobileOpenBtnRef.value?.focus()
  })
}

function handleKeydown(event: KeyboardEvent) {
  if (!isMobileMenuOpen.value) return
  if (event.key === 'Escape') {
    closeMobileMenu()
    return
  }
  trapFocusInContainer(event, mobileDrawerRef.value)
}

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
  },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-[#383D43] bg-[#17191C]/95 backdrop-blur-sm">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#FF641E] focus:text-[#17191C] focus:font-mono-tech focus:text-xs focus:font-semibold"
    >
      {{ t('nav.skipToContent') }}
    </a>

    <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
      <!-- Egyedi FORGE Engineering wordmark -->
      <NuxtLink
        :to="localePath('/')"
        class="inline-flex items-center gap-3 group shrink-0"
        :aria-label="t('brand.name')"
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          class="shrink-0"
        >
          <rect width="64" height="64" fill="#22252A" />
          <rect x="2" y="2" width="60" height="60" stroke="#383D43" stroke-width="2" />
          <path d="M18 46V18H46V26H27V30H41V37H27V46H18Z" fill="#F5F5F2" />
          <rect x="40" y="40" width="8" height="8" fill="#FF641E" />
        </svg>
        <div class="flex flex-col leading-none">
          <span class="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] text-[#F5F5F2] uppercase">
            FORGE
          </span>
          <span class="font-mono-tech text-[10px] tracking-[0.2em] text-[#A2A8B0] uppercase mt-0.5">
            ENGINEERING
          </span>
        </div>
      </NuxtLink>

      <!-- Asztali navigáció -->
      <nav :aria-label="t('nav.home')" class="hidden lg:flex items-center gap-1">
        <NuxtLink
          v-for="item in primaryNavLinks"
          :key="item.to"
          :to="item.to"
          class="px-3.5 py-2 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#D4D5D0] hover:text-[#F5F5F2] border border-transparent hover:border-[#383D43] transition-colors"
          active-class="!text-[#FF641E] border-[#383D43] bg-[#22252A]"
        >
          <span class="text-[#A2A8B0] mr-1.5">{{ item.code }}</span>{{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Jobb oldali vezérlők: HU/EN váltó + Ajánlatkérés CTA -->
      <div class="flex items-center gap-2.5 sm:gap-3">
        <div
          class="inline-flex items-center border border-[#383D43] bg-[#22252A]"
          role="group"
          :aria-label="t('nav.switchLanguage')"
        >
          <Globe class="w-3.5 h-3.5 text-[#A2A8B0] mx-2 shrink-0 hidden sm:block" aria-hidden="true" />
          <NuxtLink
            :to="buildLocaleSwitchTarget('hu')"
            :aria-current="locale === 'hu' ? 'true' : undefined"
            class="px-2.5 py-1.5 font-mono-tech text-xs font-semibold uppercase transition-colors"
            :class="
              locale === 'hu'
                ? 'bg-[#F5F5F2] text-[#17191C]'
                : 'text-[#D4D5D0] hover:text-[#F5F5F2]'
            "
          >
            HU
          </NuxtLink>
          <NuxtLink
            :to="buildLocaleSwitchTarget('en')"
            :aria-current="locale === 'en' ? 'true' : undefined"
            class="px-2.5 py-1.5 font-mono-tech text-xs font-semibold uppercase transition-colors"
            :class="
              locale === 'en'
                ? 'bg-[#F5F5F2] text-[#17191C]'
                : 'text-[#D4D5D0] hover:text-[#F5F5F2]'
            "
          >
            EN
          </NuxtLink>
        </div>

        <NuxtLink
          :to="localePath('/request-quote')"
          class="hidden sm:inline-flex forge-btn-primary !py-2 !px-4"
        >
          <span>{{ t('nav.requestQuote') }}</span>
          <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
        </NuxtLink>

        <!-- Mobilmenü nyitó gomb -->
        <button
          ref="mobileOpenBtnRef"
          type="button"
          class="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#383D43] bg-[#22252A] text-[#F5F5F2] hover:border-[#FF641E]"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="forge-mobile-drawer"
          :aria-label="t('nav.openMenu')"
          @click="openMobileMenu"
        >
          <Menu class="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Másodlagos technikai navigációs sáv nagy képernyőn -->
    <div class="hidden lg:block border-t border-[#383D43]/70 bg-[#17191C]">
      <div class="max-w-[1440px] mx-auto px-10 h-9 flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-[0.1em]">
        <div class="flex items-center gap-6">
          <NuxtLink
            v-for="sub in secondaryNavLinks"
            :key="sub.to"
            :to="sub.to"
            class="text-[#A2A8B0] hover:text-[#FF641E] transition-colors"
            active-class="!text-[#FF641E]"
          >
            {{ sub.label }}
          </NuxtLink>
        </div>
        <span class="text-[#A2A8B0]">
          {{ t('brand.demoBadge') }} // {{ t('brand.slogan') }}
        </span>
      </div>
    </div>

    <!-- Mobilos kihúzható navigációs fiók -->
    <div
      v-if="isMobileMenuOpen"
      id="forge-mobile-drawer"
      ref="mobileDrawerRef"
      role="dialog"
      aria-modal="true"
      :aria-label="t('nav.openMenu')"
      class="fixed inset-0 z-50 lg:hidden bg-[#17191C] flex flex-col overflow-y-auto"
    >
      <div class="px-4 h-18 border-b border-[#383D43] flex items-center justify-between">
        <span class="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#FF641E]">
          FORGE // NAVIGATION
        </span>
        <button
          ref="mobileCloseBtnRef"
          type="button"
          class="inline-flex items-center justify-center w-10 h-10 border border-[#383D43] bg-[#22252A] text-[#F5F5F2]"
          :aria-label="t('nav.closeMenu')"
          @click="closeMobileMenu"
        >
          <X class="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div class="p-5 flex-1 flex flex-col gap-6">
        <nav class="flex flex-col border-t border-[#383D43]">
          <NuxtLink
            v-for="item in primaryNavLinks"
            :key="item.to"
            :to="item.to"
            class="py-3.5 border-b border-[#383D43] flex items-center justify-between font-display text-2xl uppercase tracking-wide text-[#F5F5F2]"
            active-class="!text-[#FF641E]"
          >
            <span>{{ item.label }}</span>
            <span class="font-mono-tech text-xs text-[#A2A8B0]">{{ item.code }}</span>
          </NuxtLink>
        </nav>

        <div class="grid grid-cols-2 gap-2">
          <NuxtLink
            v-for="sub in secondaryNavLinks"
            :key="sub.to"
            :to="sub.to"
            class="px-3 py-2.5 border border-[#383D43] bg-[#22252A] font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0]"
            active-class="!border-[#FF641E] !text-[#FF641E]"
          >
            {{ sub.label }}
          </NuxtLink>
        </div>

        <div class="mt-auto pt-4 border-t border-[#383D43]">
          <NuxtLink :to="localePath('/request-quote')" class="forge-btn-primary w-full justify-between">
            <span>{{ t('nav.requestQuote') }}</span>
            <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
          <p class="mt-4 text-xs text-[#A2A8B0] leading-relaxed">
            {{ t('brand.disclaimer') }}
          </p>
        </div>
      </div>
    </div>
  </header>
</template>
