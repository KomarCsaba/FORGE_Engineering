<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, CheckCircle2, MapPin } from '@lucide/vue'
import { bySlug, pickByIds, relatedProjects as findRelatedProjects } from '~/utils/contentQueries'
import type { LocaleCode, Service } from '~/types/domain'
import {
  formatAreaSqm,
  formatDateLocalized,
  getLocalizedList,
  getLocalizedText,
} from '~/utils/formatting'

/**
 * Projekt esettanulmány oldala: műszaki adatlap, projektbemutatás,
 * mérnöki kihívások és megoldások, interaktív Gantt-idővonal, galéria és kapcsolódó projektek.
 */
const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { trackEvent } = useForgeAnalytics()

const { projects, services } = await useForgeContent('projects', 'services')
const project = computed(() => bySlug(projects.value, String(route.params.slug || '')))

// A staff preview may show a project that is not published yet; its drafts load in the browser.
if (!project.value && route.query.preview !== '1') {
  throw createError({ statusCode: 404, statusMessage: 'Project not found' })
}

useForgeSeo(() => ({
  title: project.value ? `${project.value.code} — ${getLocalizedText(project.value.title, currentLocale.value)}` : t('projects.eyebrow'),
  description: project.value ? getLocalizedText(project.value.subtitle, currentLocale.value) : '',
  image: project.value?.coverImage.src,
  forceNoIndex: route.query.preview === '1',
}))

onMounted(() => {
  if (project.value && route.query.preview !== '1') {
    trackEvent('project_viewed', {
      locale: currentLocale.value,
      projectCode: project.value.code,
      slug: project.value.slug,
      industry: project.value.industry,
    })
  }
})

const projectServices = computed<Service[]>(() => project.value ? pickByIds(services.value, project.value.serviceIds) : [])

const relatedProjects = computed(() => project.value ? findRelatedProjects(projects.value, project.value, 3) : [])
</script>

<template>
  <div v-if="project">
    <!-- Hero -->
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <NuxtLink
          :to="localePath('/projects')"
          class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[#A2A8B0] hover:text-[#FF641E]"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('projects.eyebrow') }}</span>
        </NuxtLink>

        <UiForgeDemoBanner :text="t('projects.caseStudy.demoBanner')" />

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-7 space-y-4">
            <div class="flex flex-wrap items-center gap-3">
              <span class="px-2.5 py-1 border border-[#FF641E] bg-[#FF641E]/15 font-mono-tech text-xs font-semibold text-[#FF641E]">
                {{ project.code }}
              </span>
              <span class="font-mono-tech text-xs uppercase text-[#D4D5D0]">
                {{ t(`industries.${project.industry}`) }}
              </span>
              <UiForgeStatusBadge :status="project.status" />
            </div>

            <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase text-[#F5F5F2] leading-[0.95]">
              {{ getLocalizedText(project.title, currentLocale) }}
            </h1>
            <p class="text-lg text-[#D4D5D0] leading-relaxed">
              {{ getLocalizedText(project.subtitle, currentLocale) }}
            </p>
            <p class="inline-flex items-center gap-2 font-mono-tech text-xs text-[#A2A8B0]">
              <MapPin class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
              <span>{{ getLocalizedText(project.location, currentLocale) }}</span>
            </p>
          </div>

          <div class="lg:col-span-5">
            <div class="border border-[#383D43] bg-[#22252A] p-2.5">
              <div class="aspect-[16/10] overflow-hidden bg-[#17191C]">
                <img
                  :src="project.coverImage.src"
                  :alt="getLocalizedText(project.coverImage.alt, currentLocale)"
                  class="w-full h-full object-cover"
                  fetchpriority="high"
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Műszaki adatlap + Projektbemutatás (Világos beton) -->
    <section class="bg-[#F1F1ED] text-[#181A1D] border-b border-[#C6C8C2] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <!-- Műszaki adatlap -->
        <aside class="lg:col-span-5 border border-[#181A1D] bg-[#F5F5F2] p-6">
          <div class="flex items-center gap-2 pb-4 mb-4 border-b border-[#181A1D]">
            <span class="w-2.5 h-2.5 bg-[#FF641E]" aria-hidden="true" />
            <h2 class="font-display text-2xl font-bold uppercase text-[#181A1D]">
              {{ t('projects.caseStudy.datasheetTitle') }}
            </h2>
          </div>

          <dl class="divide-y divide-[#181A1D]/15 text-sm">
            <div class="py-3 flex justify-between gap-4">
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">{{ t('projects.caseStudy.floorArea') }}</dt>
              <dd class="font-mono-tech font-semibold text-right">{{ formatAreaSqm(project.floorArea, currentLocale) }}</dd>
            </div>
            <div class="py-3 flex justify-between gap-4">
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">{{ t('projects.caseStudy.siteArea') }}</dt>
              <dd class="font-mono-tech font-semibold text-right">{{ formatAreaSqm(project.siteArea, currentLocale) }}</dd>
            </div>
            <div class="py-3 flex justify-between gap-4">
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">{{ t('projects.caseStudy.projectType') }}</dt>
              <dd class="font-medium text-right">{{ t(`projectTypes.${project.projectType}`) }}</dd>
            </div>
            <div class="py-3 flex justify-between gap-4">
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">{{ t('projects.caseStudy.region') }}</dt>
              <dd class="font-medium text-right">{{ t(`regions.${project.region}`) }}</dd>
            </div>
            <div class="py-3 flex justify-between gap-4">
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">{{ t('projects.caseStudy.duration') }}</dt>
              <dd class="font-mono-tech font-semibold text-right">
                {{ project.totalMonths }} {{ t('projects.caseStudy.monthsUnit') }}
                ({{ formatDateLocalized(project.startDate, currentLocale, 'monthYear') }} –
                {{ formatDateLocalized(project.completionDate, currentLocale, 'monthYear') }})
              </dd>
            </div>
            <div
              v-for="spec in project.technicalSpecifications"
              :key="spec.id"
              class="py-3 flex justify-between gap-4"
            >
              <dt class="font-mono-tech text-xs uppercase text-[#52575E]">
                {{ getLocalizedText(spec.label, currentLocale) }}
              </dt>
              <dd class="font-medium text-right">
                {{ getLocalizedText(spec.value, currentLocale) }}
              </dd>
            </div>
          </dl>

          <div class="mt-5 pt-4 border-t border-[#181A1D]">
            <p class="font-mono-tech text-[11px] uppercase text-[#52575E] mb-2">
              {{ t('projects.caseStudy.servicesScope') }}
            </p>
            <div class="flex flex-wrap gap-1.5">
              <NuxtLink
                v-for="srv in projectServices"
                :key="srv.id"
                :to="localePath(`/services/${srv.slug}`)"
                class="px-2.5 py-1 border border-[#181A1D]/30 bg-[#E6E6E1] font-mono-tech text-[11px] text-[#181A1D] hover:border-[#FF641E] hover:bg-[#FF641E] transition-colors"
              >
                {{ getLocalizedText(srv.shortTitle, currentLocale) }}
              </NuxtLink>
            </div>
          </div>
        </aside>

        <!-- Projektbemutatás -->
        <div class="lg:col-span-7 space-y-6">
          <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#181A1D]">
            {{ t('projects.caseStudy.introTitle') }}
          </h2>
          <p class="text-base text-[#181A1D] leading-relaxed">
            {{ getLocalizedText(project.description, currentLocale) }}
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-5 border border-[#181A1D]/20 bg-[#F5F5F2]">
              <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#9E3304] mb-2">
                {{ t('projects.caseStudy.baselineLabel') }}
              </h3>
              <p class="text-sm text-[#43474D] leading-relaxed">
                {{ getLocalizedText(project.baselineContext, currentLocale) }}
              </p>
            </div>
            <div class="p-5 border border-[#181A1D]/20 bg-[#F5F5F2]">
              <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#9E3304] mb-2">
                {{ t('projects.caseStudy.clientNeedsLabel') }}
              </h3>
              <p class="text-sm text-[#43474D] leading-relaxed">
                {{ getLocalizedText(project.clientNeeds, currentLocale) }}
              </p>
            </div>
          </div>

          <div class="p-5 border border-[#181A1D]/20 bg-[#F5F5F2]">
            <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#181A1D] mb-2">
              {{ t('projects.caseStudy.approachLabel') }}
            </h3>
            <p class="text-sm text-[#43474D] leading-relaxed">
              {{ getLocalizedText(project.technicalApproach, currentLocale) }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#52575E] mb-2.5">
                {{ t('projects.caseStudy.objectiveLabel') }}
              </h3>
              <ul class="space-y-2 text-sm text-[#181A1D]">
                <li
                  v-for="obj in getLocalizedList(project.objectives, currentLocale)"
                  :key="obj"
                  class="flex items-start gap-2"
                >
                  <span class="w-1.5 h-1.5 bg-[#FF641E] mt-2 shrink-0" aria-hidden="true" />
                  <span>{{ obj }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#52575E] mb-2.5">
                {{ t('projects.caseStudy.scopeLabel') }}
              </h3>
              <ul class="space-y-2 text-sm text-[#181A1D]">
                <li
                  v-for="sc in getLocalizedList(project.scope, currentLocale)"
                  :key="sc"
                  class="flex items-start gap-2"
                >
                  <span class="w-1.5 h-1.5 bg-[#181A1D] mt-2 shrink-0" aria-hidden="true" />
                  <span>{{ sc }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mérnöki kihívások és megoldások -->
    <section class="bg-[#22252A] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-8">
          {{ t('projects.caseStudy.challengesTitle') }}
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(item, idx) in project.challenges"
            :key="item.id"
            class="border border-[#383D43] bg-[#17191C] p-6 flex flex-col justify-between gap-4"
          >
            <div class="space-y-4">
              <span class="font-mono-tech text-xs text-[#FF641E]">0{{ idx + 1 }}</span>
              <h3 class="font-display text-2xl font-bold uppercase text-[#F5F5F2]">
                {{ getLocalizedText(item.title, currentLocale) }}
              </h3>
              <div>
                <p class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                  {{ t('projects.caseStudy.challengeLabel') }}
                </p>
                <p class="text-sm text-[#D4D5D0] leading-relaxed">
                  {{ getLocalizedText(item.challenge, currentLocale) }}
                </p>
              </div>
              <div class="pt-3 border-t border-[#383D43]">
                <p class="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF641E] mb-1">
                  {{ t('projects.caseStudy.solutionLabel') }}
                </p>
                <p class="text-sm text-[#F5F5F2] leading-relaxed">
                  {{ getLocalizedText(item.solution, currentLocale) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Interaktív projektidővonal -->
    <section class="bg-[#17191C] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-6">
          {{ t('projects.caseStudy.timelineTitle') }}
        </h2>
        <TimelineProjectInteractiveTimeline
          :phases="project.phases"
          :milestones="project.milestones"
          :total-months="project.totalMonths"
          :start-date="project.startDate"
        />
      </div>
    </section>

    <!-- Képgaléria és Lightbox -->
    <section class="bg-[#22252A] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-6">
          {{ t('projects.caseStudy.galleryTitle') }}
        </h2>
        <GalleryProjectGallery :images="project.gallery" />
      </div>
    </section>

    <!-- Koncepcionális eredmény + Kapcsolódó projektek -->
    <section class="bg-[#D4D5D0] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
        <div class="p-6 sm:p-8 border border-[#181A1D] bg-[#F5F5F2] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 space-y-3">
            <span class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#9E3304]">
              CONCEPT OUTCOME
            </span>
            <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D]">
              {{ t('projects.caseStudy.outcomesTitle') }}
            </h2>
            <p class="text-base text-[#181A1D] leading-relaxed">
              {{ getLocalizedText(project.outcomes.summary, currentLocale) }}
            </p>
            <p class="text-xs font-mono-tech text-[#52575E] pt-2">
              {{ getLocalizedText(project.outcomes.conceptualNote, currentLocale) }}
            </p>
          </div>
          <div class="lg:col-span-5 space-y-2.5">
            <div
              v-for="hl in getLocalizedList(project.outcomes.highlights, currentLocale)"
              :key="hl"
              class="p-3 border border-[#181A1D]/20 bg-[#F1F1ED] flex items-start gap-2.5 text-sm"
            >
              <CheckCircle2 class="w-4 h-4 text-[#9E3304] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{{ hl }}</span>
            </div>
            <NuxtLink
              :to="localePath('/request-quote')"
              class="mt-3 forge-btn-primary w-full justify-between"
            >
              <span>{{ t('home.heroPrimaryCta') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>

        <div v-if="relatedProjects.length > 0">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D] mb-6">
            {{ t('projects.caseStudy.relatedTitle') }}
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ProjectsProjectCard
              v-for="rel in relatedProjects"
              :key="rel.id"
              :project="rel"
              surface="light"
            />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
