<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, CheckSquare2 } from '@lucide/vue'
import { ENGINEERING_COMPETENCIES } from '~/content/engineering/competencies'
import { bySlug, projectsByService, relatedServices as findRelatedServices } from '~/utils/contentQueries'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'
import { buildServiceSchema } from '~/utils/structuredData'

/**
 * Szolgáltatás részletes oldala: problémafelvetés, feladatkörök, folyamatlépések,
 * kapcsolódó kompetenciák, automatikusan kapcsolódó projektek, GYIK és ajánlatkérési CTA.
 */
const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const runtimeConfig = useRuntimeConfig()
const { trackEvent } = useForgeAnalytics()

const { services, projects } = await useForgeContent('services', 'projects')
const service = computed(() => bySlug(services.value, String(route.params.slug || '')))

if (!service.value && route.query.preview !== '1') {
  throw createError({ statusCode: 404, statusMessage: 'Service not found' })
}

useForgeSeo(() => ({
  title: service.value ? getLocalizedText(service.value.title, currentLocale.value) : t('services.eyebrow'),
  description: service.value ? getLocalizedText(service.value.summary, currentLocale.value) : '',
  image: service.value?.image.src,
  forceNoIndex: route.query.preview === '1',
  structuredData: service.value
    ? buildServiceSchema(service.value, currentLocale.value, String(runtimeConfig.public.siteUrl || ''), t('brand.name'))
    : null,
}))

onMounted(() => {
  if (service.value && route.query.preview !== '1') {
    trackEvent('service_viewed', {
      locale: currentLocale.value,
      serviceCode: service.value.code,
      slug: service.value.slug,
    })
  }
})

const relatedProjects = computed(() => service.value ? projectsByService(projects.value, service.value.id) : [])
const relatedServices = computed(() => service.value ? findRelatedServices(services.value, service.value) : [])
const relatedCompetencies = computed(() =>
  ENGINEERING_COMPETENCIES.filter((comp) => service.value?.relatedCompetencyIds.includes(comp.id)),
)
</script>

<template>
  <div v-if="service">
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <NuxtLink
          :to="localePath('/services')"
          class="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[#A2A8B0] hover:text-[#FF641E] mb-6"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('services.eyebrow') }}</span>
        </NuxtLink>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-6 space-y-5">
            <span class="inline-block px-3 py-1 border border-[#FF641E] font-mono-tech text-xs font-semibold text-[#FF641E]">
              {{ service.code }}
            </span>
            <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase text-[#F5F5F2] leading-[0.95]">
              {{ getLocalizedText(service.title, currentLocale) }}
            </h1>
            <p class="text-lg text-[#D4D5D0] leading-relaxed">
              {{ getLocalizedText(service.summary, currentLocale) }}
            </p>
            <div class="pt-2">
              <NuxtLink
                :to="{ path: localePath('/request-quote'), query: { service: service.slug } }"
                class="forge-btn-primary"
              >
                <span>{{ t('services.ctaButton') }}</span>
                <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>

          <div class="lg:col-span-6">
            <div class="border border-[#383D43] bg-[#22252A] p-2.5">
              <div class="aspect-[16/10] overflow-hidden bg-[#17191C]">
                <img
                  :src="service.image.src"
                  :alt="getLocalizedText(service.image.alt, currentLocale)"
                  class="w-full h-full object-cover"
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Problémafelvetés és feladatkörök (Világos beton) -->
    <section class="bg-[#F1F1ED] text-[#181A1D] border-b border-[#C6C8C2] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div class="lg:col-span-6 space-y-5">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D]">
            {{ t('services.problemTitle') }}
          </h2>
          <p class="text-base text-[#181A1D] leading-relaxed font-medium">
            {{ getLocalizedText(service.problemStatement, currentLocale) }}
          </p>
          <p class="text-sm text-[#43474D] leading-relaxed">
            {{ getLocalizedText(service.description, currentLocale) }}
          </p>

          <div class="pt-4">
            <h3 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#52575E] mb-3">
              {{ t('services.applicationsTitle') }}
            </h3>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="area in getLocalizedList(service.applicationAreas, currentLocale)"
                :key="area"
                class="px-3 py-1.5 border border-[#181A1D]/25 bg-[#F5F5F2] font-mono-tech text-xs text-[#181A1D]"
              >
                {{ area }}
              </span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 p-6 sm:p-8 border border-[#181A1D] bg-[#F5F5F2]">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D] mb-5">
            {{ t('services.responsibilitiesTitle') }}
          </h2>
          <ul class="space-y-3">
            <li
              v-for="resp in getLocalizedList(service.responsibilities, currentLocale)"
              :key="resp"
              class="flex items-start gap-3 text-sm text-[#181A1D] leading-relaxed"
            >
              <CheckSquare2 class="w-4 h-4 text-[#9E3304] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{{ resp }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Szolgáltatási folyamat és kompetenciák -->
    <section class="bg-[#22252A] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div>
          <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-6">
            {{ t('services.processTitle') }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              v-for="step in service.processSteps"
              :key="step.step"
              class="p-6 border border-[#383D43] bg-[#17191C]"
            >
              <span class="font-display text-4xl font-bold text-[#FF641E]">{{ step.step }}</span>
              <h3 class="mt-2 font-display text-2xl font-bold uppercase text-[#F5F5F2]">
                {{ getLocalizedText(step.title, currentLocale) }}
              </h3>
              <p class="mt-2 text-sm text-[#A2A8B0] leading-relaxed">
                {{ getLocalizedText(step.description, currentLocale) }}
              </p>
            </div>
          </div>
        </div>

        <div v-if="relatedCompetencies.length > 0">
          <h2 class="font-display text-2xl font-bold uppercase text-[#F5F5F2] mb-4">
            {{ t('services.competenciesTitle') }}
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              v-for="comp in relatedCompetencies"
              :key="comp.id"
              class="p-5 border border-[#383D43] bg-[#17191C]"
            >
              <span class="font-mono-tech text-xs text-[#FF641E]">{{ comp.code }}</span>
              <h3 class="font-display text-xl font-bold uppercase text-[#F5F5F2] mt-1">
                {{ getLocalizedText(comp.title, currentLocale) }}
              </h3>
              <p class="text-xs text-[#A2A8B0] mt-2 leading-relaxed">
                {{ getLocalizedText(comp.summary, currentLocale) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Kapcsolódó projektek -->
    <section v-if="relatedProjects.length > 0" class="bg-[#17191C] border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <h2 class="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F5F5F2] mb-8">
          {{ t('services.projectsTitle') }} ({{ relatedProjects.length }})
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ProjectsProjectCard
            v-for="project in relatedProjects"
            :key="project.id"
            :project="project"
            surface="dark"
          />
        </div>
      </div>
    </section>

    <!-- GYIK és kapcsolódó szolgáltatások -->
    <section class="bg-[#D4D5D0] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div class="lg:col-span-7 space-y-4">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D] mb-4">
            {{ t('services.faqTitle') }}
          </h2>
          <div
            v-for="faq in service.faqs"
            :key="faq.id"
            class="p-5 border border-[#181A1D]/25 bg-[#F5F5F2]"
          >
            <h3 class="font-semibold text-base text-[#181A1D]">
              {{ getLocalizedText(faq.question, currentLocale) }}
            </h3>
            <p class="mt-2 text-sm text-[#43474D] leading-relaxed">
              {{ getLocalizedText(faq.answer, currentLocale) }}
            </p>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-6">
          <div class="p-6 bg-[#17191C] text-[#F5F5F2] border border-[#181A1D]">
            <h3 class="font-display text-2xl font-bold uppercase">
              {{ t('services.ctaTitle') }}
            </h3>
            <p class="mt-2 text-xs text-[#A2A8B0] leading-relaxed">
              {{ t('quote.disclaimer') }}
            </p>
            <NuxtLink
              :to="{ path: localePath('/request-quote'), query: { service: service.slug } }"
              class="mt-5 forge-btn-primary w-full justify-between"
            >
              <span>{{ t('services.ctaButton') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </NuxtLink>
          </div>

          <div v-if="relatedServices.length > 0" class="space-y-2">
            <p class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#52575E]">
              {{ t('nav.services') }}
            </p>
            <NuxtLink
              v-for="rel in relatedServices"
              :key="rel.id"
              :to="localePath(`/services/${rel.slug}`)"
              class="block p-3.5 border border-[#181A1D]/25 bg-[#F5F5F2] hover:border-[#181A1D] font-mono-tech text-xs uppercase text-[#181A1D]"
            >
              {{ rel.code }} // {{ getLocalizedText(rel.title, currentLocale) }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
