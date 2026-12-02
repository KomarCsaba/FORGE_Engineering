<script setup lang="ts">
import { ArrowUpRight, MapPin } from '@lucide/vue'
import type { LocaleCode, Project } from '~/types/domain'
import { formatAreaSqm, getLocalizedText } from '~/utils/formatting'

/**
 * Ipari karakterű projektkártya a katalógus rácsnézetéhez és a főoldali kiemelésekhez.
 */
interface Props {
  project: Project
  surface?: 'dark' | 'light'
  featuredLayout?: 'standard' | 'wide'
}

const props = withDefaults(defineProps<Props>(), {
  surface: 'dark',
  featuredLayout: 'standard',
})

const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

const projectUrl = computed(() => localePath(`/projects/${props.project.slug}`))
const isLight = computed(() => props.surface === 'light')
</script>

<template>
  <article
    class="group border flex flex-col justify-between transition-colors"
    :class="[
      isLight
        ? 'border-[#181A1D]/20 bg-[#F5F5F2] hover:border-[#181A1D]'
        : 'border-[#383D43] bg-[#22252A] hover:border-[#FF641E]',
      featuredLayout === 'wide' ? 'lg:grid lg:grid-cols-12' : '',
    ]"
  >
    <NuxtLink
      :to="projectUrl"
      class="block relative overflow-hidden bg-[#17191C]"
      :class="featuredLayout === 'wide' ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[320px]' : 'aspect-[16/10]'"
    >
      <NuxtImg
        v-if="!project.coverImage.src.endsWith('.svg')"
        :src="project.coverImage.src"
        :alt="getLocalizedText(project.coverImage.alt, currentLocale)"
        width="1120"
        height="700"
        sizes="xs:340px sm:440px lg:560px"
        quality="74"
        format="webp"
        loading="lazy"
        decoding="async"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <img
        v-else
        :src="project.coverImage.src"
        :alt="getLocalizedText(project.coverImage.alt, currentLocale)"
        width="1600"
        height="1000"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        loading="lazy"
      >
      <div class="absolute top-3 left-3 px-2.5 py-1 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-[11px] font-semibold uppercase text-[#FF641E]">
        {{ project.code }}
      </div>
      <div class="absolute top-3 right-3">
        <UiForgeStatusBadge :status="project.status" />
      </div>
    </NuxtLink>

    <div
      class="p-5 sm:p-6 flex flex-col justify-between gap-5"
      :class="featuredLayout === 'wide' ? 'lg:col-span-5' : 'flex-1'"
    >
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-wider">
          <span :class="isLight ? 'text-[#52575E]' : 'text-[#A2A8B0]'">
            {{ t(`industries.${project.industry}`) }}
          </span>
          <span :class="isLight ? 'text-[#9E3304] font-semibold' : 'text-[#FF641E]'">
            {{ t(`projectTypes.${project.projectType}`) }}
          </span>
        </div>

        <h3
          class="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase leading-tight"
          :class="isLight ? 'text-[#181A1D]' : 'text-[#F5F5F2]'"
        >
          <NuxtLink :to="projectUrl" class="hover:text-[#FF641E] transition-colors">
            {{ getLocalizedText(project.title, currentLocale) }}
          </NuxtLink>
        </h3>

        <p
          class="mt-2 text-sm leading-relaxed line-clamp-2"
          :class="isLight ? 'text-[#43474D]' : 'text-[#D4D5D0]'"
        >
          {{ getLocalizedText(project.subtitle, currentLocale) }}
        </p>
      </div>

      <div
        class="pt-4 border-t grid grid-cols-2 gap-3 text-xs font-mono-tech"
        :class="isLight ? 'border-[#181A1D]/15' : 'border-[#383D43]'"
      >
        <div>
          <span class="block text-[10px] uppercase" :class="isLight ? 'text-[#52575E]' : 'text-[#A2A8B0]'">
            {{ t('projects.table.location') }}
          </span>
          <span class="inline-flex items-center gap-1 mt-0.5 truncate max-w-full" :class="isLight ? 'text-[#181A1D]' : 'text-[#F5F5F2]'">
            <MapPin class="w-3 h-3 text-[#FF641E] shrink-0" aria-hidden="true" />
            <span class="truncate">{{ getLocalizedText(project.location, currentLocale).split('–')[0]?.trim() }}</span>
          </span>
        </div>
        <div>
          <span class="block text-[10px] uppercase" :class="isLight ? 'text-[#52575E]' : 'text-[#A2A8B0]'">
            {{ t('projects.table.area') }}
          </span>
          <span class="block mt-0.5 font-semibold" :class="isLight ? 'text-[#181A1D]' : 'text-[#F5F5F2]'">
            {{ formatAreaSqm(project.floorArea, currentLocale) }}
          </span>
        </div>
      </div>

      <NuxtLink
        :to="projectUrl"
        class="inline-flex items-center justify-between px-4 py-2.5 border font-mono-tech text-xs font-semibold uppercase tracking-wider transition-colors"
        :class="
          isLight
            ? 'border-[#181A1D] text-[#181A1D] hover:bg-[#181A1D] hover:text-[#F5F5F2]'
            : 'border-[#383D43] bg-[#17191C] text-[#F5F5F2] hover:border-[#FF641E] hover:text-[#FF641E]'
        "
      >
        <span>{{ t('home.featuredProjects.viewCaseStudy') }}</span>
        <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
      </NuxtLink>
    </div>
  </article>
</template>
