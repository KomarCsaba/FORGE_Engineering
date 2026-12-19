<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { SITE_CONFIG } from '~/config/site'

/**
 * Vállalati lábléc kétnyelvű navigációval és kötelező demonstrációs tájékoztatóval.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()

const currentLocale = computed(() => (locale.value === 'en' ? 'en' : 'hu'))
</script>

<template>
  <footer class="bg-[#17191C] text-[#F5F5F2] border-t border-[#383D43]">
    <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#383D43]">
        <!-- Márka blokk -->
        <div class="lg:col-span-4 space-y-4">
          <div class="flex items-center gap-3">
            <span class="w-3 h-3 bg-[#FF641E] inline-block" aria-hidden="true" />
            <span class="font-display text-2xl font-bold uppercase tracking-wider">
              {{ SITE_CONFIG.brandName }}
            </span>
          </div>
          <p class="font-mono-tech text-xs uppercase tracking-[0.12em] text-[#D4D5D0]">
            {{ t('brand.slogan') }}
          </p>
          <div class="pt-2 space-y-1 font-mono-tech text-xs text-[#A2A8B0]">
            <p>{{ SITE_CONFIG.demoContact.coordinates }}</p>
            <p>{{ SITE_CONFIG.demoContact.address[currentLocale] }}</p>
            <p>{{ SITE_CONFIG.demoContact.email }} · {{ SITE_CONFIG.demoContact.phone }}</p>
          </div>
        </div>

        <!-- Fő oldalak -->
        <div class="lg:col-span-3 space-y-3">
          <h2 class="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#FF641E]">
            01 // {{ t('nav.projects') }} &amp; {{ t('nav.services') }}
          </h2>
          <ul class="space-y-2 text-sm text-[#D4D5D0]">
            <li>
              <NuxtLink :to="localePath('/services')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.services') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/projects')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.projects') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/engineering')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.engineering') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/process')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.process') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/sustainability')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.sustainability') }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Vállalati és szerkesztőségi oldalak -->
        <div class="lg:col-span-2 space-y-3">
          <h2 class="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#FF641E]">
            02 // FORGE
          </h2>
          <ul class="space-y-2 text-sm text-[#D4D5D0]">
            <li>
              <NuxtLink :to="localePath('/about')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.about') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/team')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.team') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/careers')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.careers') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/insights')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.insights') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/contact')" class="hover:text-[#FF641E] transition-colors">
                {{ t('nav.contact') }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Ajánlatkérési blokk -->
        <div class="lg:col-span-3 space-y-4">
          <h2 class="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#FF641E]">
            03 // {{ t('nav.requestQuote') }}
          </h2>
          <p class="text-sm text-[#A2A8B0] leading-relaxed">
            {{ t('home.closingCta.subtitle') }}
          </p>
          <NuxtLink :to="localePath('/request-quote')" class="forge-btn-primary w-full justify-between">
            <span>{{ t('nav.requestQuote') }}</span>
            <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>

      <!-- Kötelező fiktív demonstrációs jogi nyilatkozat (HU & EN) -->
      <div class="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-9 space-y-2 border-l-2 border-[#FF641E] pl-4">
          <p class="text-xs sm:text-sm text-[#F5F5F2] leading-relaxed">
            {{ SITE_CONFIG.disclaimer.hu }}
          </p>
          <p class="text-xs text-[#A2A8B0] leading-relaxed">
            {{ SITE_CONFIG.disclaimer.en }}
          </p>
        </div>
        <div class="lg:col-span-3 lg:text-right font-mono-tech text-xs text-[#A2A8B0] uppercase">
          <p>FORGE ENGINEERING CONCEPT</p>
          <p class="mt-1">PORTFOLIO REFERENCE // NUXT + VUE 3</p>
          <NuxtLink :to="localePath('/privacy')" class="mt-3 inline-block normal-case text-[#FF8A52] underline">{{ t('privacy.title') }}</NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
