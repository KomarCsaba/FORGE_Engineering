/**
 * Projektkatalógus szűrési, rendezési és URL-paraméter feldolgozási logika.
 * Tiszta függvényekből áll, hogy SSR-ben, kliensen és Vitest egységtesztekben is determinisztikusan fusson.
 */

import type {
  IndustryId,
  LocaleCode,
  Project,
  ProjectSizeCategory,
  ProjectStatus,
  ProjectTypeId,
  RegionId,
} from '~/types/domain'
import { getLocalizedText, getProjectSizeCategory } from './formatting'

export type ProjectSortOption = 'newest' | 'oldest' | 'area_asc' | 'area_desc' | 'title'
export type ProjectViewMode = 'grid' | 'list'

export interface ProjectFilterState {
  search: string
  industry: IndustryId | 'all'
  projectType: ProjectTypeId | 'all'
  serviceId: string | 'all'
  region: RegionId | 'all'
  sizeCategory: ProjectSizeCategory | 'all'
  status: ProjectStatus | 'all'
  year: number | 'all'
  featuredOnly: boolean
  sort: ProjectSortOption
  view: ProjectViewMode
}

export interface AvailableProjectFilterOptions {
  industries: IndustryId[]
  projectTypes: ProjectTypeId[]
  serviceIds: string[]
  regions: RegionId[]
  sizeCategories: ProjectSizeCategory[]
  statuses: ProjectStatus[]
  years: number[]
}

const VALID_SORT_OPTIONS: readonly ProjectSortOption[] = [
  'newest',
  'oldest',
  'area_asc',
  'area_desc',
  'title',
]

export function createDefaultProjectFilters(): ProjectFilterState {
  return {
    search: '',
    industry: 'all',
    projectType: 'all',
    serviceId: 'all',
    region: 'all',
    sizeCategory: 'all',
    status: 'all',
    year: 'all',
    featuredOnly: false,
    sort: 'newest',
    view: 'grid',
  }
}

export function extractProjectYear(project: Project): number {
  const year = Number.parseInt(project.startDate.slice(0, 4), 10)
  return Number.isFinite(year) ? year : 2025
}

/**
 * Összegyűjti a ténylegesen előforduló szűrőopciókat az adatállományból,
 * így a felületen soha nem jelenik meg üres találatot adó szűrési érték.
 */
export function getAvailableFilterOptions(projects: Project[]): AvailableProjectFilterOptions {
  const industries = new Set<IndustryId>()
  const projectTypes = new Set<ProjectTypeId>()
  const serviceIds = new Set<string>()
  const regions = new Set<RegionId>()
  const sizeCategories = new Set<ProjectSizeCategory>()
  const statuses = new Set<ProjectStatus>()
  const years = new Set<number>()

  for (const project of projects) {
    industries.add(project.industry)
    projectTypes.add(project.projectType)
    for (const sId of project.serviceIds) {
      serviceIds.add(sId)
    }
    regions.add(project.region)
    sizeCategories.add(getProjectSizeCategory(project.floorArea))
    statuses.add(project.status)
    years.add(extractProjectYear(project))
  }

  const sizeOrder: ProjectSizeCategory[] = ['compact', 'medium', 'large', 'mega']
  const statusOrder: ProjectStatus[] = ['in_progress', 'planned', 'completed']

  return {
    industries: Array.from(industries),
    projectTypes: Array.from(projectTypes),
    serviceIds: Array.from(serviceIds),
    regions: Array.from(regions),
    sizeCategories: sizeOrder.filter((size) => sizeCategories.has(size)),
    statuses: statusOrder.filter((status) => statuses.has(status)),
    years: Array.from(years).sort((a, b) => b - a),
  }
}

function normalizeQueryScalar(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0].trim()
  return ''
}

/**
 * Biztonságosan feldolgozza az URL query paramétereket.
 * Az érvénytelen vagy nem létező opciók automatikusan az alapértelmezett értékre esnek vissza.
 */
export function parseProjectFiltersFromQuery(
  query: Record<string, unknown>,
  available: AvailableProjectFilterOptions,
): ProjectFilterState {
  const defaults = createDefaultProjectFilters()

  const search = normalizeQueryScalar(query.q).slice(0, 80)

  const rawIndustry = normalizeQueryScalar(query.industry) as IndustryId
  const industry = available.industries.includes(rawIndustry) ? rawIndustry : defaults.industry

  const rawType = normalizeQueryScalar(query.type) as ProjectTypeId
  const projectType = available.projectTypes.includes(rawType) ? rawType : defaults.projectType

  const rawService = normalizeQueryScalar(query.service)
  const serviceId = available.serviceIds.includes(rawService) ? rawService : defaults.serviceId

  const rawRegion = normalizeQueryScalar(query.region) as RegionId
  const region = available.regions.includes(rawRegion) ? rawRegion : defaults.region

  const rawSize = normalizeQueryScalar(query.size) as ProjectSizeCategory
  const sizeCategory = available.sizeCategories.includes(rawSize) ? rawSize : defaults.sizeCategory

  const rawStatus = normalizeQueryScalar(query.status) as ProjectStatus
  const status = available.statuses.includes(rawStatus) ? rawStatus : defaults.status

  const rawYearQuery = normalizeQueryScalar(query.year)
  const rawYear = /^\d{4}$/.test(rawYearQuery) ? Number(rawYearQuery) : Number.NaN
  const year = Number.isInteger(rawYear) && available.years.includes(rawYear) ? rawYear : defaults.year

  const rawFeatured = normalizeQueryScalar(query.featured)
  const featuredOnly = rawFeatured === '1' || rawFeatured === 'true'

  const rawSort = normalizeQueryScalar(query.sort) as ProjectSortOption
  const sort = VALID_SORT_OPTIONS.includes(rawSort) ? rawSort : defaults.sort

  const rawView = normalizeQueryScalar(query.view)
  const view: ProjectViewMode = rawView === 'list' ? 'list' : 'grid'

  return {
    search,
    industry,
    projectType,
    serviceId,
    region,
    sizeCategory,
    status,
    year,
    featuredOnly,
    sort,
    view,
  }
}

export function serializeProjectFiltersToQuery(filters: ProjectFilterState): Record<string, string> {
  const query: Record<string, string> = {}

  if (filters.search.trim()) query.q = filters.search.trim()
  if (filters.industry !== 'all') query.industry = filters.industry
  if (filters.projectType !== 'all') query.type = filters.projectType
  if (filters.serviceId !== 'all') query.service = filters.serviceId
  if (filters.region !== 'all') query.region = filters.region
  if (filters.sizeCategory !== 'all') query.size = filters.sizeCategory
  if (filters.status !== 'all') query.status = filters.status
  if (filters.year !== 'all') query.year = String(filters.year)
  if (filters.featuredOnly) query.featured = '1'
  if (filters.sort !== 'newest') query.sort = filters.sort
  if (filters.view !== 'grid') query.view = filters.view

  return query
}

export function filterProjects(
  projects: Project[],
  filters: ProjectFilterState,
  locale: LocaleCode,
): Project[] {
  const query = filters.search.trim().toLowerCase()

  return projects.filter((project) => {
    if (query) {
      const title = getLocalizedText(project.title, locale).toLowerCase()
      const subtitle = getLocalizedText(project.subtitle, locale).toLowerCase()
      const location = getLocalizedText(project.location, locale).toLowerCase()
      const code = project.code.toLowerCase()
      const matchesQuery =
        title.includes(query) ||
        subtitle.includes(query) ||
        location.includes(query) ||
        code.includes(query)
      if (!matchesQuery) return false
    }

    if (filters.industry !== 'all' && project.industry !== filters.industry) return false
    if (filters.projectType !== 'all' && project.projectType !== filters.projectType) return false
    if (filters.serviceId !== 'all' && !project.serviceIds.includes(filters.serviceId)) return false
    if (filters.region !== 'all' && project.region !== filters.region) return false
    if (filters.sizeCategory !== 'all' && getProjectSizeCategory(project.floorArea) !== filters.sizeCategory) {
      return false
    }
    if (filters.status !== 'all' && project.status !== filters.status) return false
    if (filters.year !== 'all' && extractProjectYear(project) !== filters.year) return false
    if (filters.featuredOnly && !project.featured) return false

    return true
  })
}

export function sortProjects(
  projects: Project[],
  sort: ProjectSortOption,
  locale: LocaleCode,
): Project[] {
  const copy = [...projects]
  copy.sort((a, b) => {
    switch (sort) {
      case 'newest':
        return b.startDate.localeCompare(a.startDate)
      case 'oldest':
        return a.startDate.localeCompare(b.startDate)
      case 'area_asc':
        return a.floorArea - b.floorArea
      case 'area_desc':
        return b.floorArea - a.floorArea
      case 'title':
        return getLocalizedText(a.title, locale).localeCompare(
          getLocalizedText(b.title, locale),
          locale === 'hu' ? 'hu-HU' : 'en-US',
        )
    }
  })
  return copy
}

export function countActiveProjectFilters(filters: ProjectFilterState): number {
  let count = 0
  if (filters.search.trim()) count += 1
  if (filters.industry !== 'all') count += 1
  if (filters.projectType !== 'all') count += 1
  if (filters.serviceId !== 'all') count += 1
  if (filters.region !== 'all') count += 1
  if (filters.sizeCategory !== 'all') count += 1
  if (filters.status !== 'all') count += 1
  if (filters.year !== 'all') count += 1
  if (filters.featuredOnly) count += 1
  return count
}
