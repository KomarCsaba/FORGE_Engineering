<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedText } from '~/utils/formatting'

/**
 * A vállalatról (/about) oldal – a FORGE koncepciója, mérnöki értékei,
 * működési modellje és a csapat bemutatása kitalált cégtörténet vagy létszámadatok nélkül.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { services: SERVICES, team: TEAM_MEMBERS } = await useForgeContent('services', 'team')

useForgeSeo(() => ({
  title: t('aboutPage.title'),
  description: t('aboutPage.subtitle'),
  image: '/images/about/forge-studio-engineering.jpg',
}))

const engineeringValues = computed(() =>
  currentLocale.value === 'hu'
    ? [
        { code: 'VAL-01', title: 'Műszaki átláthatóság', desc: 'Dokumentált döntési alapok, világos csomaghatárok és tételes műszaki kommunikáció.' },
        { code: 'VAL-02', title: 'Projektközpontú működés', desc: 'Minden beruházást dedikált projektstruktúra, mérföldkő-ütemterv és felelősségi mátrix támogat.' },
        { code: 'VAL-03', title: 'Szakági integráció', desc: 'Az építészet, statika, gépészet és helyszíni logisztika egyetlen közös koordinációs keretben dolgozik.' },
        { code: 'VAL-04', title: 'Minőségorientált fegyelem', desc: 'Fáziszáró ellenőrzési pontok és visszakövethető megvalósulási dokumentáció minden beruházáson.' },
      ]
    : [
        { code: 'VAL-01', title: 'Technical Transparency', desc: 'Documented decision baselines, clear scope boundaries, and direct technical reporting.' },
        { code: 'VAL-02', title: 'Project-Centered Governance', desc: 'Every asset is organized around dedicated milestone schedules, risk logs, and clear ownership.' },
        { code: 'VAL-03', title: 'Cross-Discipline Alignment', desc: 'Architecture, structure, MEP, and site logistics operate inside one shared coordination framework.' },
        { code: 'VAL-04', title: 'Quality Discipline', desc: 'Stage-gate inspection hold points and traceable as-built handover records across every phase.' },
      ],
)
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('aboutPage.eyebrow')"
          :title="t('aboutPage.title')"
          :subtitle="t('aboutPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('brand.disclaimer')" />
      </div>
    </section>

    <section class="bg-[#F1F1ED] text-[#181A1D] border-b border-[#C6C8C2] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-6 space-y-5">
          <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#181A1D]">
            {{ t('aboutPage.conceptTitle') }}
          </h2>
          <p class="text-base text-[#181A1D] leading-relaxed font-medium">
            {{ t('aboutPage.conceptBody') }}
          </p>
          <p class="text-sm text-[#43474D] leading-relaxed">
            {{ t('brand.disclaimer') }}
          </p>
        </div>
        <div class="lg:col-span-6">
          <div class="border border-[#181A1D] bg-[#17191C] p-2.5">
            <img
              src="/images/about/forge-studio-engineering.jpg"
              :alt="t('aboutPage.conceptTitle')"
              class="w-full aspect-[16/10] object-cover"
              loading="lazy"
            >
          </div>
        </div>
      </div>
    </section>

    <section class="bg-[#22252A] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-8">
          {{ t('aboutPage.valuesTitle') }}
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="val in engineeringValues"
            :key="val.code"
            class="p-6 border border-[#383D43] bg-[#17191C]"
          >
            <span class="font-mono-tech text-xs text-[#FF641E]">{{ val.code }}</span>
            <h3 class="mt-2 font-display text-2xl font-bold uppercase text-[#F5F5F2]">
              {{ val.title }}
            </h3>
            <p class="mt-2 text-sm text-[#A2A8B0] leading-relaxed">{{ val.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-[#17191C] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div class="lg:col-span-6 space-y-4">
          <h2 class="font-display text-3xl font-bold uppercase text-[#F5F5F2]">
            {{ t('nav.services') }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <NuxtLink
              v-for="srv in SERVICES"
              :key="srv.id"
              :to="localePath(`/services/${srv.slug}`)"
              class="p-3.5 border border-[#383D43] bg-[#22252A] hover:border-[#FF641E] flex items-center justify-between gap-2 text-sm"
            >
              <span>{{ getLocalizedText(srv.shortTitle, currentLocale) }}</span>
              <ArrowUpRight class="w-4 h-4 text-[#FF641E] shrink-0" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-4">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-display text-3xl font-bold uppercase text-[#F5F5F2]">
              {{ t('aboutPage.teamPreviewTitle') }}
            </h2>
            <NuxtLink :to="localePath('/team')" class="font-mono-tech text-xs uppercase text-[#FF641E] hover:underline inline-flex items-center gap-1">
              <span>{{ t('aboutPage.teamLink') }}</span>
              <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
            </NuxtLink>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              v-for="member in TEAM_MEMBERS.slice(0, 4)"
              :key="member.id"
              class="p-4 border border-[#383D43] bg-[#22252A] flex items-center gap-3.5"
            >
              <div class="w-12 h-12 shrink-0 border border-[#FF641E] bg-[#17191C] flex items-center justify-center font-display text-xl font-bold text-[#F5F5F2]">
                {{ member.monogram }}
              </div>
              <div class="min-w-0">
                <p class="font-semibold text-sm text-[#F5F5F2] truncate">{{ member.name }}</p>
                <p class="font-mono-tech text-[11px] text-[#A2A8B0] truncate">
                  {{ getLocalizedText(member.role, currentLocale) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
