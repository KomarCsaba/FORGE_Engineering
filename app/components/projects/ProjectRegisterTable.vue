<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import type { LocaleCode, Project } from '~/types/domain'
import { formatAreaSqm, getLocalizedText } from '~/utils/formatting'

/**
 * Mérnöki projektjegyzék listanézet a katalógushoz.
 * Asztalon precíz adatsorokkal, mobilon kompakt kártyás elrendezéssel jelenik meg vízszintes görgetés nélkül.
 */
interface Props {
  projects: Project[]
}

defineProps<Props>()

const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
</script>

<template>
  <div class="border border-[#383D43] bg-[#17191C]">
    <!-- Asztali táblázatos jegyzék -->
    <div class="hidden lg:block overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-[#383D43] bg-[#22252A] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#A2A8B0]">
            <th class="py-3.5 px-4">{{ t('projects.table.code') }}</th>
            <th class="py-3.5 px-4">{{ t('projects.table.project') }}</th>
            <th class="py-3.5 px-4">{{ t('projects.table.industry') }}</th>
            <th class="py-3.5 px-4">{{ t('projects.table.location') }}</th>
            <th class="py-3.5 px-4 text-right">{{ t('projects.table.area') }}</th>
            <th class="py-3.5 px-4">{{ t('projects.table.duration') }}</th>
            <th class="py-3.5 px-4">{{ t('projects.table.status') }}</th>
            <th class="py-3.5 px-4 text-right">{{ t('projects.table.action') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="project in projects"
            :key="project.id"
            class="border-b border-[#383D43]/70 hover:bg-[#22252A]/75 transition-colors"
          >
            <td class="py-4 px-4 font-mono-tech text-xs font-semibold text-[#FF641E]">
              {{ project.code }}
            </td>
            <td class="py-4 px-4">
              <NuxtLink
                :to="localePath(`/projects/${project.slug}`)"
                class="font-display text-xl font-bold uppercase text-[#F5F5F2] hover:text-[#FF641E] transition-colors"
              >
                {{ getLocalizedText(project.title, currentLocale) }}
              </NuxtLink>
              <p class="text-xs text-[#A2A8B0] mt-0.5">
                {{ t(`projectTypes.${project.projectType}`) }}
              </p>
            </td>
            <td class="py-4 px-4 text-sm text-[#D4D5D0]">
              {{ t(`industries.${project.industry}`) }}
            </td>
            <td class="py-4 px-4 text-sm text-[#D4D5D0]">
              {{ getLocalizedText(project.location, currentLocale) }}
            </td>
            <td class="py-4 px-4 text-right font-mono-tech text-sm font-semibold text-[#F5F5F2]">
              {{ formatAreaSqm(project.floorArea, currentLocale) }}
            </td>
            <td class="py-4 px-4 font-mono-tech text-xs text-[#D4D5D0]">
              {{ project.totalMonths }} {{ t('projects.caseStudy.monthsUnit') }}
            </td>
            <td class="py-4 px-4">
              <UiForgeStatusBadge :status="project.status" />
            </td>
            <td class="py-4 px-4 text-right">
              <NuxtLink
                :to="localePath(`/projects/${project.slug}`)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#383D43] bg-[#22252A] font-mono-tech text-xs uppercase text-[#F5F5F2] hover:border-[#FF641E] hover:text-[#FF641E]"
              >
                <span>{{ t('common.learnMore') }}</span>
                <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobilos és közepes képernyős kompakt sorok -->
    <div class="lg:hidden divide-y divide-[#383D43]">
      <div v-for="project in projects" :key="project.id" class="p-4 space-y-3 bg-[#17191C]">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono-tech text-xs font-semibold text-[#FF641E]">{{ project.code }}</span>
          <UiForgeStatusBadge :status="project.status" />
        </div>
        <div>
          <NuxtLink
            :to="localePath(`/projects/${project.slug}`)"
            class="font-display text-2xl font-bold uppercase text-[#F5F5F2] hover:text-[#FF641E]"
          >
            {{ getLocalizedText(project.title, currentLocale) }}
          </NuxtLink>
          <p class="text-xs text-[#A2A8B0] mt-1">
            {{ t(`industries.${project.industry}`) }} · {{ getLocalizedText(project.location, currentLocale) }}
          </p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-[#383D43]/60 font-mono-tech text-xs">
          <span class="text-[#F5F5F2] font-semibold">
            {{ formatAreaSqm(project.floorArea, currentLocale) }}
          </span>
          <NuxtLink
            :to="localePath(`/projects/${project.slug}`)"
            class="inline-flex items-center gap-1 text-[#FF641E] uppercase"
          >
            <span>{{ t('home.featuredProjects.viewCaseStudy') }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
