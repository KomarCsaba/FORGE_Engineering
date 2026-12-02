import { describe, expect, it } from 'vitest'
import { PROJECTS } from '~/content'
import {
  addMonthsToIsoDate,
  calculateMilestonePositions,
  calculatePhaseDurationLabel,
  calculatePhasePositions,
} from '~/utils/timeline'

describe('Interactive Project Timeline Calculations', () => {
  it('computes phase bar offsets and widths proportionally from totalMonths', () => {
    const project = PROJECTS[0]!
    const layouts = calculatePhasePositions(
      project.phases,
      project.totalMonths,
      project.startDate,
      'en',
    )

    expect(layouts.length).toBe(project.phases.length)
    expect(layouts[0]!.leftPercent).toBe(0)
    expect(layouts[0]!.widthPercent).toBeCloseTo((4 / project.totalMonths) * 100, 1)

    for (const item of layouts) {
      expect(item.leftPercent).toBeGreaterThanOrEqual(0)
      expect(item.leftPercent + item.widthPercent).toBeLessThanOrEqual(100.1)
    }
  })

  it('computes milestone positions and duration labels accurately', () => {
    const project = PROJECTS[0]!
    const msLayouts = calculateMilestonePositions(project.milestones, project.totalMonths, 'hu')
    expect(msLayouts.length).toBe(project.milestones.length)
    expect(msLayouts[msLayouts.length - 1]!.leftPercent).toBe(100)

    expect(calculatePhaseDurationLabel(1)).toEqual({ hu: '1 hónap', en: '1 month' })
    expect(calculatePhaseDurationLabel(5)).toEqual({ hu: '5 hónap', en: '5 months' })
    expect(addMonthsToIsoDate('2025-02-01', 3)).toBe('2025-05-01')
  })

  it('clamps month-end days instead of overflowing into the following month', () => {
    expect(addMonthsToIsoDate('2025-01-31', 1)).toBe('2025-02-28')
    expect(addMonthsToIsoDate('2024-01-31', 1)).toBe('2024-02-29')
    expect(addMonthsToIsoDate('2025-03-31', 1)).toBe('2025-04-30')
    expect(addMonthsToIsoDate('2025-12-31', 2)).toBe('2026-02-28')
  })
})
