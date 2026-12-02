import { PROJECTS_PART_1 } from './part1'
import { PROJECTS_PART_2 } from './part2'
import type { Project } from '~/types/domain'

export const PROJECTS: Project[] = [...PROJECTS_PART_1, ...PROJECTS_PART_2]
