<script setup lang="ts">
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, X } from '@lucide/vue'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedText } from '~/utils/formatting'
import {
  countActiveProjectFilters,
  createDefaultProjectFilters,
  filterProjects,
  getAvailableFilterOptions,
  parseProjectFiltersFromQuery,
  serializeProjectFiltersToQuery,
  sortProjects,
} from '~/utils/projectFilter'
import type { ProjectFilterState, ProjectSortOption } from '~/utils/projectFilter'

/**
 * Teljes értékű, interaktív projektkatalógus (/projects).
 * 8 szűrődimenzió (csak létező adatokra), rendezés, rács/jegyzék nézet,
 * megosztható URL-paraméterek és mobilbarát szűrőpanel.
 */
const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { projects: PROJECTS, services: SERVICES } = await useForgeContent('projects', 'services')

useForgeSeo(() => ({
  title: t('projects.title'),
  description: t('projects.subtitle'),
}))

const availableOptions = computed(() => getAvailableFilterOptions(PROJECTS.value))
const filters = ref<ProjectFilterState>(
  parseProjectFiltersFromQuery(route.query as Record<string, unknown>, availableOptions.value),
)
const isMobileFiltersOpen = ref(false)

// URL query változásának szinkronizálása (pl. nyelvváltás vagy böngésző vissza gomb)
watch(
  () => route.query,
  (nextQuery) => {
    const parsed = parseProjectFiltersFromQuery(
      nextQuery as Record<string, unknown>,
      availableOptions.value,
    )
    if (
      JSON.stringify(serializeProjectFiltersToQuery(parsed)) !==
      JSON.stringify(serializeProjectFiltersToQuery(filters.value))
    ) {
      filters.value = parsed
    }
  },
)

// Szűrők változásakor az URL frissítése (tiszta, megosztható linkek)
function syncFiltersToUrl(next: ProjectFilterState) {
  const serialized = serializeProjectFiltersToQuery(next)
  const currentSerialized = serializeProjectFiltersToQuery(
    parseProjectFiltersFromQuery(route.query as Record<string, unknown>, availableOptions.value),
  )
  if (JSON.stringify(serialized) !== JSON.stringify(currentSerialized)) {
    router.replace({ query: serialized })
  }
}

watch(
  filters,
  (next) => {
    syncFiltersToUrl(next)
  },
  { deep: true },
)

const filteredAndSortedProjects = computed(() => {
  const filtered = filterProjects(PROJECTS.value, filters.value, currentLocale.value)
  return sortProjects(filtered, filters.value.sort, currentLocale.value)
})

const activeFilterCount = computed(() => countActiveProjectFilters(filters.value))

function resetAllFilters() {
  const currentView = filters.value.view
  filters.value = {
    ...createDefaultProjectFilters(),
    view: currentView,
  }
}

function getServiceLabel(serviceId: string): string {
  const srv = SERVICES.value.find((s) => s.id === serviceId)
  return srv ? getLocalizedText(srv.shortTitle, currentLocale.value) : serviceId
}

const sortOptions: ProjectSortOption[] = ['newest', 'oldest', 'area_asc', 'area_desc', 'title']
</script>

<template>
  <div>
    <!-- Fejléc -->
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t('projects.eyebrow')"
          :title="t('projects.title')"
          :subtitle="t('projects.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('brand.disclaimer')" />
      </div>
    </section>

    <!-- Katalógus vezérlő és eredményterület -->
    <section class="bg-[#17191C] py-10 lg:py-14">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <!-- Kereső, rendezés, nézetváltó és mobilos szűrőgomb -->
        <div class="p-4 border border-[#383D43] bg-[#22252A] grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div class="lg:col-span-5 relative">
            <Search class="w-4 h-4 text-[#A2A8B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <label for="project-search-input" class="sr-only">{{ t('common.search') }}</label>
            <input
              id="project-search-input"
              v-model="filters.search"
              type="search"
              :placeholder="t('projects.searchPlaceholder')"
              class="w-full pl-10 pr-4 py-2.5 bg-[#17191C] border border-[#383D43] text-sm text-[#F5F5F2] placeholder-[#777D84] focus:border-[#FF641E]"
            >
          </div>

          <div class="lg:col-span-3">
            <label for="project-sort-select" class="sr-only">{{ t('projects.sort.label') }}</label>
            <select
              id="project-sort-select"
              v-model="filters.sort"
              class="w-full px-3 py-2.5 bg-[#17191C] border border-[#383D43] font-mono-tech text-xs text-[#F5F5F2] focus:border-[#FF641E]"
            >
              <option v-for="opt in sortOptions" :key="opt" :value="opt">
                {{ t('projects.sort.label') }}: {{ t(`projects.sort.${opt}`) }}
              </option>
            </select>
          </div>

          <div class="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <button
              type="button"
              class="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs uppercase text-[#F5F5F2]"
              :aria-expanded="isMobileFiltersOpen"
              @click="isMobileFiltersOpen = !isMobileFiltersOpen"
            >
              <SlidersHorizontal class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
              <span>{{ t('projects.filters.mobileToggle') }}</span>
              <span v-if="activeFilterCount > 0" class="px-1.5 py-0.5 bg-[#FF641E] text-[#17191C] font-bold">
                {{ activeFilterCount }}
              </span>
            </button>

            <div class="inline-flex border border-[#383D43] bg-[#17191C]" role="group" aria-label="View mode">
              <button
                type="button"
                class="px-3 py-2 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase transition-colors"
                :class="filters.view === 'grid' ? 'bg-[#FF641E] text-[#17191C] font-semibold' : 'text-[#D4D5D0] hover:text-[#F5F5F2]'"
                :aria-pressed="filters.view === 'grid'"
                @click="filters.view = 'grid'"
              >
                <LayoutGrid class="w-4 h-4" aria-hidden="true" />
                <span>{{ t('projects.view.grid') }}</span>
              </button>
              <button
                type="button"
                class="px-3 py-2 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase transition-colors"
                :class="filters.view === 'list' ? 'bg-[#FF641E] text-[#17191C] font-semibold' : 'text-[#D4D5D0] hover:text-[#F5F5F2]'"
                :aria-pressed="filters.view === 'list'"
                @click="filters.view = 'list'"
              >
                <List class="w-4 h-4" aria-hidden="true" />
                <span>{{ t('projects.view.list') }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Összetett szűrőpanel (mobilon nyitható/zárható, asztalon mindig látható) -->
        <div
          :class="isMobileFiltersOpen ? 'block' : 'hidden lg:block'"
          class="p-5 border border-[#383D43] bg-[#22252A] space-y-4"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <!-- Iparág -->
            <div>
              <label for="filter-industry" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.industry') }}
              </label>
              <select
                id="filter-industry"
                v-model="filters.industry"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="ind in availableOptions.industries" :key="ind" :value="ind">
                  {{ t(`industries.${ind}`) }}
                </option>
              </select>
            </div>

            <!-- Projekttípus -->
            <div>
              <label for="filter-type" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.projectType') }}
              </label>
              <select
                id="filter-type"
                v-model="filters.projectType"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="pt in availableOptions.projectTypes" :key="pt" :value="pt">
                  {{ t(`projectTypes.${pt}`) }}
                </option>
              </select>
            </div>

            <!-- Szolgáltatás -->
            <div>
              <label for="filter-service" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.service') }}
              </label>
              <select
                id="filter-service"
                v-model="filters.serviceId"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="sId in availableOptions.serviceIds" :key="sId" :value="sId">
                  {{ getServiceLabel(sId) }}
                </option>
              </select>
            </div>

            <!-- Régió -->
            <div>
              <label for="filter-region" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.region') }}
              </label>
              <select
                id="filter-region"
                v-model="filters.region"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="reg in availableOptions.regions" :key="reg" :value="reg">
                  {{ t(`regions.${reg}`) }}
                </option>
              </select>
            </div>

            <!-- Projektméret -->
            <div>
              <label for="filter-size" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.size') }}
              </label>
              <select
                id="filter-size"
                v-model="filters.sizeCategory"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="sz in availableOptions.sizeCategories" :key="sz" :value="sz">
                  {{ t(`sizeCategories.${sz}`) }}
                </option>
              </select>
            </div>

            <!-- Állapot -->
            <div>
              <label for="filter-status" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.status') }}
              </label>
              <select
                id="filter-status"
                v-model="filters.status"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="st in availableOptions.statuses" :key="st" :value="st">
                  {{ t(`status.${st}`) }}
                </option>
              </select>
            </div>

            <!-- Kezdési év -->
            <div>
              <label for="filter-year" class="block font-mono-tech text-[10px] uppercase tracking-wider text-[#A2A8B0] mb-1">
                {{ t('projects.filters.year') }}
              </label>
              <select
                id="filter-year"
                v-model="filters.year"
                class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] text-xs text-[#F5F5F2]"
              >
                <option value="all">{{ t('projects.filters.all') }}</option>
                <option v-for="yr in availableOptions.years" :key="yr" :value="yr">
                  {{ yr }}
                </option>
              </select>
            </div>

            <!-- Kiemelt projektek kapcsoló -->
            <div class="flex items-end">
              <label class="w-full px-3 py-2 bg-[#17191C] border border-[#383D43] flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  v-model="filters.featuredOnly"
                  type="checkbox"
                  class="w-4 h-4 accent-[#FF641E]"
                >
                <span class="font-mono-tech text-xs text-[#F5F5F2]">
                  {{ t('projects.filters.featuredOnly') }}
                </span>
              </label>
            </div>
          </div>

          <!-- Találatszám és aktív szűrők törlése -->
          <div class="pt-3 border-t border-[#383D43] flex flex-wrap items-center justify-between gap-3">
            <p class="font-mono-tech text-xs text-[#D4D5D0]" aria-live="polite">
              <span class="text-[#FF641E] font-bold">{{ filteredAndSortedProjects.length }}</span>
              / {{ PROJECTS.length }} {{ t('common.results') }}
            </p>

            <button
              v-if="activeFilterCount > 0"
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#FF641E] text-xs font-mono-tech uppercase text-[#FF641E] hover:bg-[#FF641E] hover:text-[#17191C] transition-colors"
              @click="resetAllFilters"
            >
              <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ t('common.clearFilters') }} ({{ activeFilterCount }})</span>
            </button>
          </div>
        </div>

        <!-- Aktív szűrő chipek gyors törléshez -->
        <div v-if="activeFilterCount > 0" class="flex flex-wrap gap-2">
          <button
            v-if="filters.industry !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.industry = 'all'"
          >
            <span>{{ t(`industries.${filters.industry}`) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.projectType !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.projectType = 'all'"
          >
            <span>{{ t(`projectTypes.${filters.projectType}`) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.serviceId !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.serviceId = 'all'"
          >
            <span>{{ getServiceLabel(filters.serviceId) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.region !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.region = 'all'"
          >
            <span>{{ t(`regions.${filters.region}`) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.sizeCategory !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.sizeCategory = 'all'"
          >
            <span>{{ t(`sizeCategories.${filters.sizeCategory}`) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.status !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.status = 'all'"
          >
            <span>{{ t(`status.${filters.status}`) }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.year !== 'all'"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.year = 'all'"
          >
            <span>{{ filters.year }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
          <button
            v-if="filters.featuredOnly"
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22252A] border border-[#383D43] font-mono-tech text-[11px] text-[#F5F5F2] hover:border-[#FF641E]"
            @click="filters.featuredOnly = false"
          >
            <span>{{ t('projects.filters.featuredOnly') }}</span>
            <X class="w-3 h-3 text-[#FF641E]" aria-hidden="true" />
          </button>
        </div>

        <!-- Eredmények vagy üres állapot -->
        <div v-if="filteredAndSortedProjects.length === 0" class="p-12 border border-[#383D43] bg-[#22252A] text-center space-y-4">
          <p class="font-display text-2xl uppercase text-[#F5F5F2]">
            {{ t('common.noResults') }}
          </p>
          <button type="button" class="forge-btn-primary" @click="resetAllFilters">
            {{ t('common.clearFilters') }}
          </button>
        </div>

        <div
          v-else-if="filters.view === 'grid'"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <ProjectsProjectCard
            v-for="project in filteredAndSortedProjects"
            :key="project.id"
            :project="project"
            surface="dark"
          />
        </div>

        <ProjectsProjectRegisterTable
          v-else
          :projects="filteredAndSortedProjects"
        />
      </div>
    </section>
  </div>
</template>
