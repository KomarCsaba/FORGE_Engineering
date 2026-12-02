import { describe, expect, it } from 'vitest'
import { PROJECTS } from '~/content'
import {
  createDefaultProjectFilters,
  filterProjects,
  getAvailableFilterOptions,
  parseProjectFiltersFromQuery,
  serializeProjectFiltersToQuery,
  sortProjects,
} from '~/utils/projectFilter'

describe('Project Catalog Filtering, Sorting & URL Query Parsing', () => {
  const available = getAvailableFilterOptions(PROJECTS)

  it('extracts only existing filter options from the dataset', () => {
    expect(available.industries.length).toBeGreaterThan(0)
    expect(available.years).toContain(2025)
    expect(available.statuses).toContain('completed')
  })

  it('filters by search query, industry, size category, and featured flag', () => {
    const base = createDefaultProjectFilters()

    const byIndustry = filterProjects(PROJECTS, { ...base, industry: 'logistics' }, 'en')
    expect(byIndustry.length).toBe(3)
    expect(byIndustry.every((p) => p.industry === 'logistics')).toBe(true)

    const bySearch = filterProjects(PROJECTS, { ...base, search: 'Foundry' }, 'hu')
    expect(bySearch.length).toBe(1)
    expect(bySearch[0]?.slug).toBe('foundry-04')

    const byFeatured = filterProjects(PROJECTS, { ...base, featuredOnly: true }, 'en')
    expect(byFeatured.length).toBe(6)
  })

  it('sorts projects deterministically by area and title', () => {
    const asc = sortProjects(PROJECTS, 'area_asc', 'en')
    const desc = sortProjects(PROJECTS, 'area_desc', 'en')
    expect(asc[0]!.floorArea).toBeLessThanOrEqual(asc[asc.length - 1]!.floorArea)
    expect(desc[0]!.floorArea).toBeGreaterThanOrEqual(desc[desc.length - 1]!.floorArea)

    const byTitle = sortProjects(PROJECTS, 'title', 'en')
    expect(byTitle[0]!.title.en.localeCompare(byTitle[1]!.title.en)).toBeLessThanOrEqual(0)
  })

  it('safely handles invalid or tampered URL query parameters', () => {
    const parsed = parseProjectFiltersFromQuery(
      {
        industry: 'non_existent_sector',
        year: 'not-a-year',
        sort: 'hack_sort',
        view: 'list',
        featured: '1',
      },
      available,
    )

    expect(parsed.industry).toBe('all')
    expect(parsed.year).toBe('all')
    expect(parsed.sort).toBe('newest')
    expect(parsed.view).toBe('list')
    expect(parsed.featuredOnly).toBe(true)

    // Hibás formátumú évszűrők (részleges szám, előjel, betűtoldás) elutasítása
    for (const malformedYear of ['2025abc', '2025.5', '+2025', '02025', '202', ' 2025foo']) {
      const check = parseProjectFiltersFromQuery({ year: malformedYear }, available)
      expect(check.year).toBe('all')
    }
  })

  it('serializes only non-default filter values for clean shareable URLs', () => {
    const defaults = createDefaultProjectFilters()
    expect(serializeProjectFiltersToQuery(defaults)).toEqual({})

    const customized = {
      ...defaults,
      industry: 'renovation' as const,
      sort: 'area_desc' as const,
      view: 'list' as const,
    }
    expect(serializeProjectFiltersToQuery(customized)).toEqual({
      industry: 'renovation',
      sort: 'area_desc',
      view: 'list',
    })
  })
})
