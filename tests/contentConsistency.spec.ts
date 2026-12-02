import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ARTICLES,
  PROJECTS,
  SERVICES,
  getProjectsByServiceId,
  getRelatedProjects,
  validateContentConsistency,
} from '~/content'

describe('FORGE Content Consistency & Relations', () => {
  it('passes central content consistency validation with zero issues', () => {
    const issues = validateContentConsistency()
    expect(issues).toEqual([])
  })

  it('contains at least 8 detailed services, 12 projects, and 6 articles', () => {
    expect(SERVICES.length).toBeGreaterThanOrEqual(8)
    expect(PROJECTS.length).toBeGreaterThanOrEqual(12)
    expect(ARTICLES.length).toBeGreaterThanOrEqual(6)
  })

  it('verifies every referenced local image file actually exists in public/', () => {
    const publicDir = resolve(process.cwd(), 'public')

    for (const project of PROJECTS) {
      expect(existsSync(resolve(publicDir, project.coverImage.src.replace(/^\//, '')))).toBe(true)
      for (const img of project.gallery) {
        expect(existsSync(resolve(publicDir, img.src.replace(/^\//, '')))).toBe(true)
      }
    }

    for (const service of SERVICES) {
      expect(existsSync(resolve(publicDir, service.image.src.replace(/^\//, '')))).toBe(true)
    }

    for (const article of ARTICLES) {
      expect(existsSync(resolve(publicDir, article.coverImage.src.replace(/^\//, '')))).toBe(true)
    }
  })

  it('resolves many-to-many service-project relations and related projects accurately', () => {
    const generalContractingProjects = getProjectsByServiceId('srv-general-contracting')
    expect(generalContractingProjects.length).toBeGreaterThanOrEqual(4)

    const firstProject = PROJECTS[0]!
    const related = getRelatedProjects(firstProject, 3)
    expect(related.length).toBe(3)
    expect(related.every((p) => p.id !== firstProject.id)).toBe(true)
  })
})
