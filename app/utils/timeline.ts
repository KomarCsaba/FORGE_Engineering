/**
 * Interaktív projektidővonal-számítások.
 * A grafikus Gantt-sávok és mérföldkő-jelölők pozíciója közvetlenül az adatmodellből származik.
 */

import type {
  LocaleCode,
  LocalizedText,
  Project,
  ProjectMilestone,
  ProjectPhase,
} from '~/types/domain'
import { formatDateLocalized } from './formatting'

export interface TimelinePhaseLayout {
  phase: ProjectPhase
  leftPercent: number
  widthPercent: number
  startDateIso: string
  endDateIso: string
  startDateFormatted: string
  endDateFormatted: string
  durationLabel: LocalizedText
}

export interface TimelineMilestoneLayout {
  milestone: ProjectMilestone
  leftPercent: number
  formattedDate: string
}

/**
 * Hónapok hozzáadása egy ISO dátumhoz UTC-biztos módon, hónapvégi nap-túlcsordulás nélkül
 * (pl. 2025-01-31 + 1 hónap -> 2025-02-28, nem 2025-03-03).
 */
export function addMonthsToIsoDate(isoDate: string, monthsToAdd: number): string {
  const parts = isoDate.split('-').map((p) => Number.parseInt(p, 10))
  const year = parts[0] || 2025
  const monthIndex = (parts[1] || 1) - 1
  const day = parts[2] || 1

  const zeroBasedMonth = monthIndex + monthsToAdd
  const targetYear = year + Math.floor(zeroBasedMonth / 12)
  const targetMonthIndex = ((zeroBasedMonth % 12) + 12) % 12
  const maxDayInTargetMonth = new Date(
    Date.UTC(targetYear, targetMonthIndex + 1, 0),
  ).getUTCDate()
  const clampedDay = Math.min(Math.max(1, day), maxDayInTargetMonth)

  const y = String(targetYear)
  const m = String(targetMonthIndex + 1).padStart(2, '0')
  const d = String(clampedDay).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function calculatePhaseDurationLabel(durationMonths: number): LocalizedText {
  const safeMonths = Math.max(1, Math.round(durationMonths))
  return {
    hu: `${safeMonths} hónap`,
    en: safeMonths === 1 ? '1 month' : `${safeMonths} months`,
  }
}

/**
 * Kiszámítja az egyes projektfázisok százalékos eltolását és szélességét a teljes időtartamhoz viszonyítva.
 */
export function calculatePhasePositions(
  phases: ProjectPhase[],
  totalMonths: number,
  projectStartDate: string,
  locale: LocaleCode,
): TimelinePhaseLayout[] {
  const safeTotal = Math.max(1, totalMonths)

  return phases.map((phase) => {
    const clampedStart = Math.max(0, Math.min(phase.startMonth, safeTotal - 0.5))
    const clampedDuration = Math.max(0.5, Math.min(phase.durationMonths, safeTotal - clampedStart))
    const leftPercent = Number(((clampedStart / safeTotal) * 100).toFixed(2))
    const widthPercent = Number(((clampedDuration / safeTotal) * 100).toFixed(2))

    const startDateIso = addMonthsToIsoDate(projectStartDate, Math.round(phase.startMonth))
    const endDateIso = addMonthsToIsoDate(
      projectStartDate,
      Math.round(phase.startMonth + phase.durationMonths),
    )

    return {
      phase,
      leftPercent,
      widthPercent,
      startDateIso,
      endDateIso,
      startDateFormatted: formatDateLocalized(startDateIso, locale, 'monthYear'),
      endDateFormatted: formatDateLocalized(endDateIso, locale, 'monthYear'),
      durationLabel: calculatePhaseDurationLabel(phase.durationMonths),
    }
  })
}

export function calculateMilestonePositions(
  milestones: ProjectMilestone[],
  totalMonths: number,
  locale: LocaleCode,
): TimelineMilestoneLayout[] {
  const safeTotal = Math.max(1, totalMonths)

  return milestones.map((milestone) => {
    const clampedOffset = Math.max(0, Math.min(milestone.monthOffset, safeTotal))
    const leftPercent = Number(((clampedOffset / safeTotal) * 100).toFixed(2))
    return {
      milestone,
      leftPercent,
      formattedDate: formatDateLocalized(milestone.date, locale, 'monthYear'),
    }
  })
}

/**
 * Ellenőrzi egy projekt dátumainak és fázisainak időbeli konzisztenciáját.
 */
export function validateProjectTimelineIntegrity(project: Project): string[] {
  const issues: string[] = []
  if (project.totalMonths <= 0) {
    issues.push(`Project ${project.id} has non-positive totalMonths (${project.totalMonths})`)
  }
  if (project.completionDate < project.startDate) {
    issues.push(`Project ${project.id} completionDate precedes startDate`)
  }
  for (const phase of project.phases) {
    if (phase.durationMonths <= 0) {
      issues.push(`Phase ${phase.id} in ${project.id} has invalid duration`)
    }
    if (phase.startMonth < 0 || phase.startMonth + phase.durationMonths > project.totalMonths + 0.5) {
      issues.push(`Phase ${phase.id} in ${project.id} exceeds project totalMonths`)
    }
  }
  for (const ms of project.milestones) {
    if (ms.monthOffset < 0 || ms.monthOffset > project.totalMonths + 0.5) {
      issues.push(`Milestone ${ms.id} in ${project.id} exceeds project totalMonths`)
    }
  }
  return issues
}
