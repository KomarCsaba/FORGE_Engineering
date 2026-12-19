<script setup lang="ts">
import { ArrowRight, ArrowUpRight, Compass, Cpu, HardHat, Layers } from '@lucide/vue'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedText } from '~/utils/formatting'
import { buildOrganizationSchema } from '~/utils/structuredData'

/**
 * FORGE Engineering főoldal.
 * Váltakozó sötét ipari (#17191C / #22252A) és világos beton (#F1F1ED / #D4D5D0) szekciók,
 * aszimmetrikus geometrikus Hero, kiemelt projektek, mérnöki szemlélet SVG-kkel,
 * interaktív 7 lépéses életciklus-idővonal és iparági navigáció.
 */
const { locale, t, tm, rt } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { industries: INDUSTRIES, projects: PROJECTS, services: SERVICES } = await useForgeContent('industries', 'projects', 'services')
const runtimeConfig = useRuntimeConfig()
const siteContact = useSiteContact()

useForgeSeo(() => ({
  title: `${t('brand.name')} — ${t('brand.slogan')}`,
  description: t('home.heroLead'),
  structuredData: buildOrganizationSchema({
    siteUrl: String(runtimeConfig.public.siteUrl || ''),
    locale: currentLocale.value,
    name: t('brand.name'),
    description: t('home.heroLead'),
    email: siteContact.value.email,
    phone: siteContact.value.phone,
  }),
}))

const heroContainerRef = ref<HTMLElement | null>(null)
const belowFoldRef = ref<HTMLElement | null>(null)
const { useStaggerReveal } = useForgeMotion()
useStaggerReveal(belowFoldRef)

const featuredProjects = computed(() => PROJECTS.value.filter((project) => project.featured).slice(0, 6))

const corePillars = computed(() => [
  {
    code: '01',
    title: currentLocale.value === 'hu' ? 'Mérnöki tervezés' : 'Engineering',
    serviceSlug: 'engineering-design',
    desc:
      currentLocale.value === 'hu'
        ? 'BIM-koordinált szerkezeti, gépészeti és kivitelezhetőségi tervezési rendszerek.'
        : 'BIM-coordinated structural, MEP, and constructability design frameworks.',
    icon: Compass,
  },
  {
    code: '02',
    title: currentLocale.value === 'hu' ? 'Generálkivitelezés' : 'Construction',
    serviceSlug: 'general-contracting',
    desc:
      currentLocale.value === 'hu'
        ? 'Nagyléptékű acél- és vasbeton szerkezetépítés, helyszíni szakági irányítás.'
        : 'Heavy structural steel and concrete construction with disciplined site control.',
    icon: HardHat,
  },
  {
    code: '03',
    title: currentLocale.value === 'hu' ? 'Projektmenedzsment' : 'Project Management',
    serviceSlug: 'project-management',
    desc:
      currentLocale.value === 'hu'
        ? 'Kritikus út alapú ütemezés, kockázatkezelés és dokumentált műszaki átadás.'
        : 'Critical-path scheduling, active risk control, and structured technical handover.',
    icon: Layers,
  },
  {
    code: '04',
    title: currentLocale.value === 'hu' ? 'Ipari fejlesztés' : 'Industrial Development',
    serviceSlug: 'industrial-halls',
    desc:
      currentLocale.value === 'hu'
        ? 'Technológiaorientált gyártócsarnokok, logisztikai központok és közműbázisok.'
        : 'Process-driven manufacturing halls, logistics hubs, and utility infrastructure.',
    icon: Cpu,
  },
])

const mindsetTopicKeys = [
  'predictability',
  'constructability',
  'quality',
  'risk',
  'coordination',
  'documentation',
] as const

interface LifecycleStepItem {
  code: string
  title: string
  summary: string
  detail: string
  output: string
}

const lifecycleSteps = computed<LifecycleStepItem[]>(() => {
  const raw = tm('home.lifecycle.steps') as unknown[]
  return raw.map((item) => {
    const obj = item as Record<string, unknown>
    return {
      code: rt(obj.code as string),
      title: rt(obj.title as string),
      summary: rt(obj.summary as string),
      detail: rt(obj.detail as string),
      output: rt(obj.output as string),
    }
  })
})

const activeLifecycleIndex = ref(0)
const activeLifecycleStep = computed(() => lifecycleSteps.value[activeLifecycleIndex.value] ?? lifecycleSteps.value[0])

const serviceQuickLinks = computed(() => SERVICES.value.slice(0, 4))
</script>

<template>
  <div ref="heroContainerRef">
    <!-- 00 // ASZIMMETRIKUS GEOMETRIKUS HERO SZAKASZ -->
    <section class="relative forge-grid-dark border-b border-[#383D43] overflow-hidden">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12 lg:py-20">
        <!-- Felső műszaki koordináta sáv -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 sm:pb-6 sm:mb-8 border-b border-[#383D43] font-mono-tech text-[11px] uppercase tracking-[0.14em]"
        >
          <span class="text-[#FF641E]">{{ t('home.heroEyebrow') }}</span>
          <span class="text-[#A2A8B0] hidden sm:inline">{{ t('home.heroMeta.coordinateValue') }}</span>
        </div>

        <!-- Aszimmetrikus fő kompozíció: 6 oszlop tipográfia + adatok / 6 oszlop fotó -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-stretch">
          <div class="lg:col-span-6 flex flex-col justify-between space-y-5 sm:space-y-8">
            <div>
              <h1 class="font-display font-bold uppercase text-4xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] leading-[0.94] tracking-tight text-[#F5F5F2]">
                {{ t('home.heroTitle') }}
              </h1>
              <p class="mt-3 sm:mt-6 text-base sm:text-xl text-[#D4D5D0] max-w-xl leading-snug sm:leading-relaxed">
                {{ t('home.heroLead') }}
              </p>

              <div class="mt-5 sm:mt-8 flex flex-wrap gap-2.5 sm:gap-3">
                <NuxtLink :to="localePath('/request-quote')" class="forge-btn-primary !py-3 !px-4 sm:!py-3.5 sm:!px-6">
                  <span>{{ t('home.heroPrimaryCta') }}</span>
                  <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
                </NuxtLink>
                <NuxtLink :to="localePath('/projects')" class="forge-btn-secondary-dark !py-3 !px-4 sm:!py-3.5 sm:!px-6">
                  <span>{{ t('home.heroSecondaryCta') }}</span>
                  <ArrowRight class="w-4 h-4" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>

            <!-- Alsó műszaki tájékoztató blokk (mobilon kompakt, asztalon teljes rács) -->
            <div class="hidden sm:grid grid-cols-2 border border-[#383D43] bg-[#22252A]">
              <div class="p-4 border-r border-[#383D43]">
                <span class="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A2A8B0] block">
                  {{ t('home.heroMeta.scopeLabel') }}
                </span>
                <span class="font-mono-tech text-xs text-[#F5F5F2] mt-1 block">
                  {{ t('home.heroMeta.scopeValue') }}
                </span>
              </div>
              <div class="p-4">
                <span class="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A2A8B0] block">
                  00 // CONCEPT STATUS
                </span>
                <span class="font-mono-tech text-xs text-[#FF641E] mt-1 block">
                  {{ t('brand.slogan') }}
                </span>
              </div>
            </div>
          </div>

          <!-- Jobb oldali műszaki fotókeret mérővonal-motívumokkal -->
          <div class="lg:col-span-6 relative">
            <div class="relative h-full min-h-[220px] sm:min-h-[380px] lg:min-h-[480px] border border-[#383D43] bg-[#22252A] p-2 sm:p-3">
              <!-- Sarokjelölők -->
              <span class="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#FF641E]" aria-hidden="true" />
              <span class="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#FF641E]" aria-hidden="true" />
              <span class="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#FF641E]" aria-hidden="true" />
              <span class="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#FF641E]" aria-hidden="true" />

              <div class="relative w-full h-full overflow-hidden bg-[#17191C]">
                <NuxtImg
                  src="/images/hero/forge-hero-steel.jpg"
                  :alt="currentLocale === 'hu' ? 'Modern acélszerkezetes ipari csarnok kivitelezés közben' : 'Modern structural steel industrial hall under organized construction'"
                  width="1360"
                  height="756"
                  sizes="xs:360px sm:540px md:640px lg:680px"
                  quality="75"
                  format="webp"
                  loading="eager"
                  decoding="async"
                  fetchpriority="high"
                  :preload="{ fetchPriority: 'high' }"
                  class="w-full h-full object-cover"
                />
                <div class="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-[11px]">
                  <span class="text-[#F5F5F2]">STRUCTURAL STEEL // CLEAR SPAN BAY</span>
                  <span class="text-[#FF641E]">AXIS 01–14</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 01 // KOMPETENCIÁK ÁTTEKINTÉSE (Sötét másodlagos) -->
    <section ref="belowFoldRef" class="bg-[#22252A] border-b border-[#383D43] py-16 lg:py-24">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <UiForgeSectionHeader
          :eyebrow="t('home.competencies.eyebrow')"
          :title="t('home.competencies.title')"
          :subtitle="t('home.competencies.subtitle')"
          theme="dark"
        />

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#383D43]">
          <NuxtLink
            v-for="pillar in corePillars"
            :key="pillar.code"
            :to="localePath(`/services/${pillar.serviceSlug}`)"
            class="group p-6 sm:p-7 border-r border-b border-[#383D43] bg-[#17191C] hover:bg-[#1E2126] transition-colors flex flex-col justify-between gap-6"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-6">
                <span class="font-display text-4xl font-bold text-[#FF641E]">{{ pillar.code }}</span>
                <component :is="pillar.icon" class="w-5 h-5 text-[#A2A8B0] group-hover:text-[#F5F5F2] transition-colors" aria-hidden="true" />
              </div>
              <h3 class="font-display text-2xl font-bold uppercase text-[#F5F5F2] group-hover:text-[#FF641E] transition-colors">
                {{ pillar.title }}
              </h3>
              <p class="mt-3 text-sm text-[#A2A8B0] leading-relaxed">
                {{ pillar.desc }}
              </p>
            </div>
            <div class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] group-hover:text-[#FF641E]">
              <span>{{ t('common.learnMore') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </div>
          </NuxtLink>
        </div>

        <div class="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#383D43]">
          <div class="flex flex-wrap gap-2">
            <NuxtLink
              v-for="srv in serviceQuickLinks"
              :key="srv.id"
              :to="localePath(`/services/${srv.slug}`)"
              class="px-3 py-1.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#FF641E]"
            >
              {{ srv.code }} · {{ getLocalizedText(srv.shortTitle, currentLocale) }}
            </NuxtLink>
          </div>
          <NuxtLink :to="localePath('/services')" class="forge-btn-secondary-dark">
            <span>{{ t('common.viewAll') }} (8)</span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 02 // KIEMELT PROJEKTEK (Világos betonfelület) -->
    <section class="forge-grid-light text-[#181A1D] border-b border-[#C6C8C2] py-16 lg:py-24">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div class="flex flex-wrap items-end justify-between gap-6 mb-10">
          <UiForgeSectionHeader
            class="!mb-0"
            :eyebrow="t('home.featuredProjects.eyebrow')"
            :title="t('home.featuredProjects.title')"
            :subtitle="t('home.featuredProjects.subtitle')"
            theme="light"
          />
          <NuxtLink :to="localePath('/projects')" class="forge-btn-secondary-light shrink-0">
            <span>{{ t('common.viewAll') }} (12)</span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
        </div>

        <!-- Változatos kompozíció: 1 teljes szélességű kiemelt kártya + 2 + 3 oszlopos rács -->
        <div class="space-y-6">
          <ProjectsProjectCard
            v-if="featuredProjects[0]"
            :project="featuredProjects[0]"
            surface="light"
            featured-layout="wide"
          />

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProjectsProjectCard
              v-for="project in featuredProjects.slice(1, 3)"
              :key="project.id"
              :project="project"
              surface="light"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ProjectsProjectCard
              v-for="project in featuredProjects.slice(3, 6)"
              :key="project.id"
              :project="project"
              surface="light"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 03 // MÉRNÖKI SZEMLÉLET (Blueprint-inspirált szekció egyedi SVG ábrával) -->
    <section class="forge-blueprint-grid border-b border-[#383D43] py-16 lg:py-24">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div class="lg:col-span-5">
            <UiForgeSectionHeader
              :eyebrow="t('home.mindset.eyebrow')"
              :title="t('home.mindset.title')"
              :subtitle="t('home.mindset.subtitle')"
              theme="dark"
            />

            <!-- Egyedi műszaki SVG diagram -->
            <div class="border border-[#383D43] bg-[#17191C] p-4">
              <svg viewBox="0 0 480 280" class="w-full h-auto" role="img" :aria-label="t('home.mindset.title')">
                <rect x="12" y="12" width="456" height="256" stroke="#383D43" stroke-width="1.5" fill="none" />
                <line x1="24" y1="220" x2="456" y2="220" stroke="#777D84" stroke-width="1.5" />
                <!-- Rácsostartó és pillér séma -->
                <rect x="64" y="90" width="16" height="130" fill="#D4D5D0" />
                <rect x="232" y="90" width="16" height="130" fill="#D4D5D0" />
                <rect x="400" y="90" width="16" height="130" fill="#D4D5D0" />
                <polygon points="56,90 424,90 424,60 56,60" fill="none" stroke="#FF641E" stroke-width="2" />
                <path d="M56 90L100 60L144 90L188 60L232 90L276 60L320 90L364 60L424 90" stroke="#D4D5D0" stroke-width="1.5" fill="none" />
                <!-- Koordináta vonalak -->
                <line x1="80" y1="145" x2="400" y2="145" stroke="#FF641E" stroke-dasharray="6 4" stroke-width="1.5" />
                <circle cx="240" cy="145" r="5" fill="#FF641E" />
                <text x="32" y="42" fill="#A2A8B0" font-family="monospace" font-size="11">BLUEPRINT // TOLERANCE &amp; COORDINATION</text>
                <text x="32" y="248" fill="#777D84" font-family="monospace" font-size="10">BAY A-B // SPAN MODULE</text>
                <text x="320" y="248" fill="#FF641E" font-family="monospace" font-size="10">DATUM ±0.00</text>
              </svg>
            </div>

            <div class="mt-6">
              <NuxtLink :to="localePath('/engineering')" class="forge-btn-primary">
                <span>{{ t('nav.engineering') }}</span>
                <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#383D43]">
            <div
              v-for="(key, idx) in mindsetTopicKeys"
              :key="key"
              class="p-6 border-r border-b border-[#383D43] bg-[#17191C]/90"
            >
              <span class="font-mono-tech text-xs text-[#FF641E]">0{{ idx + 1 }}</span>
              <h3 class="mt-2 font-display text-2xl font-bold uppercase text-[#F5F5F2]">
                {{ t(`home.mindset.topics.${key}.title`) }}
              </h3>
              <p class="mt-2 text-sm text-[#A2A8B0] leading-relaxed">
                {{ t(`home.mindset.topics.${key}.desc`) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 04 // A PROJEKT ÉLETCIKLUSA (7 fázisú interaktív idővonal – Betonfelület) -->
    <section class="bg-[#D4D5D0] text-[#181A1D] border-b border-[#B6B8B2] py-16 lg:py-24">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <UiForgeSectionHeader
          :eyebrow="t('home.lifecycle.eyebrow')"
          :title="t('home.lifecycle.title')"
          :subtitle="t('home.lifecycle.subtitle')"
          theme="light"
        />

        <!-- Fázisválasztó lépések -->
        <div
          class="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-6"
          role="tablist"
          :aria-label="t('home.lifecycle.title')"
        >
          <button
            v-for="(step, idx) in lifecycleSteps"
            :key="step.code"
            type="button"
            role="tab"
            :aria-selected="activeLifecycleIndex === idx"
            class="min-w-0 p-3.5 border text-left transition-colors"
            :class="
              activeLifecycleIndex === idx
                ? 'border-[#181A1D] bg-[#17191C] text-[#F5F5F2]'
                : 'border-[#181A1D]/25 bg-[#F1F1ED] text-[#181A1D] hover:border-[#181A1D]'
            "
            @click="activeLifecycleIndex = idx"
          >
            <span
              class="font-mono-tech text-xs font-bold block"
              :class="activeLifecycleIndex === idx ? 'text-[#FF641E]' : 'text-[#52575E]'"
            >
              {{ step.code }}
            </span>
            <span class="font-display text-lg font-bold uppercase leading-tight mt-1 block break-words">
              {{ step.title }}
            </span>
          </button>
        </div>

        <!-- Aktív fázis részletes magyarázata -->
        <div
          v-if="activeLifecycleStep"
          role="tabpanel"
          class="border border-[#181A1D] bg-[#F5F5F2] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div class="lg:col-span-8">
            <span class="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#9E3304]">
              PHASE {{ activeLifecycleStep.code }}
            </span>
            <h3 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#181A1D] mt-1">
              {{ activeLifecycleStep.title }}
            </h3>
            <p class="mt-3 text-base text-[#181A1D] font-medium">
              {{ activeLifecycleStep.summary }}
            </p>
            <p class="mt-2 text-sm text-[#43474D] leading-relaxed max-w-3xl">
              {{ activeLifecycleStep.detail }}
            </p>
          </div>

          <div class="lg:col-span-4 p-5 bg-[#17191C] text-[#F5F5F2] border border-[#181A1D]">
            <span class="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#FF641E] block">
              KEY OUTPUT
            </span>
            <p class="font-mono-tech text-sm mt-2 leading-relaxed">
              {{ activeLifecycleStep.output }}
            </p>
            <NuxtLink
              :to="localePath('/process')"
              class="mt-4 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase text-[#D4D5D0] hover:text-[#FF641E]"
            >
              <span>{{ t('nav.process') }}</span>
              <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 05 // IPARÁGAK (Közvetlen szűrés a projektkatalógusra) -->
    <section class="bg-[#17191C] border-b border-[#383D43] py-16 lg:py-24">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <UiForgeSectionHeader
          :eyebrow="t('home.industriesSection.eyebrow')"
          :title="t('home.industriesSection.title')"
          :subtitle="t('home.industriesSection.subtitle')"
          theme="dark"
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NuxtLink
            v-for="industry in INDUSTRIES"
            :key="industry.id"
            :to="{ path: localePath('/projects'), query: { industry: industry.id } }"
            class="group p-6 border border-[#383D43] bg-[#22252A] hover:border-[#FF641E] transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <span class="font-mono-tech text-xs text-[#FF641E]">{{ industry.code }}</span>
              <h3 class="mt-2 font-display text-2xl font-bold uppercase text-[#F5F5F2] group-hover:text-[#FF641E] transition-colors">
                {{ getLocalizedText(industry.name, currentLocale) }}
              </h3>
              <p class="mt-2 text-xs text-[#A2A8B0] leading-relaxed">
                {{ getLocalizedText(industry.description, currentLocale) }}
              </p>
            </div>
            <div class="flex items-center justify-between pt-3 border-t border-[#383D43] font-mono-tech text-[11px] uppercase text-[#D4D5D0]">
              <span>{{ t('projects.eyebrow') }}</span>
              <ArrowUpRight class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 06 // ZÁRÓ CTA (Erőteljes narancs kiemelés) -->
    <section class="bg-[#FF641E] text-[#17191C] py-16 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-8">
          <p class="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] mb-3">
            {{ t('home.closingCta.eyebrow') }}
          </p>
          <h2 class="font-display font-bold uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.95]">
            {{ t('home.closingCta.title') }}
          </h2>
          <p class="mt-4 text-base sm:text-lg font-medium max-w-2xl">
            {{ t('home.closingCta.subtitle') }}
          </p>
        </div>
        <div class="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
          <NuxtLink
            :to="localePath('/request-quote')"
            class="inline-flex items-center justify-between px-6 py-4 bg-[#17191C] text-[#F5F5F2] font-mono-tech text-xs font-semibold uppercase tracking-wider hover:bg-[#22252A] transition-colors"
          >
            <span>{{ t('home.closingCta.primary') }}</span>
            <ArrowUpRight class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink
            :to="localePath('/contact')"
            class="inline-flex items-center justify-between px-6 py-4 border-2 border-[#17191C] text-[#17191C] font-mono-tech text-xs font-semibold uppercase tracking-wider hover:bg-[#17191C] hover:text-[#F5F5F2] transition-colors"
          >
            <span>{{ t('home.closingCta.secondary') }}</span>
            <ArrowRight class="w-4 h-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
