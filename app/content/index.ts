/**
 * Központi tartalom-hozzáférési és konzisztencia-ellenőrző réteg.
 * Minden oldal és komponens ezen a modulon keresztül éri el a strukturált adatokat.
 */

import { ARTICLES } from './articles'
import { CAREER_POSITIONS } from './careers'
import {
  BUILDING_LAYERS,
  CONSTRUCTION_PROCESS_PHASES,
  ENGINEERING_COMPETENCIES,
  SUSTAINABILITY_PRINCIPLES,
} from './engineering/competencies'
import { INDUSTRIES } from './industries'
import { PROJECTS } from './projects'
import { SERVICES } from './services'
import { TEAM_MEMBERS } from './team'
import type { Article, CareerPosition, Industry, IndustryId, Project, Service } from '~/types/domain'
import { validateProjectTimelineIntegrity } from '~/utils/timeline'

export {
  ARTICLES,
  BUILDING_LAYERS,
  CAREER_POSITIONS,
  CONSTRUCTION_PROCESS_PHASES,
  ENGINEERING_COMPETENCIES,
  INDUSTRIES,
  PROJECTS,
  SERVICES,
  SUSTAINABILITY_PRINCIPLES,
  TEAM_MEMBERS,
}

export function getFeaturedProjects(): Project[] {
  return PROJECTS.filter((project) => project.featured)
}

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug)
}

export function getProjectById(id: string): Project | undefined {
  return PROJECTS.find((project) => project.id === id)
}

export function getRelatedProjects(project: Project, limit = 3): Project[] {
  const explicit = project.relatedProjectIds
    .map((id) => getProjectById(id))
    .filter((item): item is Project => Boolean(item && item.id !== project.id))

  if (explicit.length >= limit) {
    return explicit.slice(0, limit)
  }

  const fallback = PROJECTS.filter(
    (candidate) =>
      candidate.id !== project.id &&
      !explicit.some((e) => e.id === candidate.id) &&
      (candidate.industry === project.industry ||
        candidate.projectType === project.projectType ||
        candidate.serviceIds.some((s) => project.serviceIds.includes(s))),
  )

  return [...explicit, ...fallback].slice(0, limit)
}

export function getProjectsByServiceId(serviceId: string): Project[] {
  return PROJECTS.filter((project) => project.serviceIds.includes(serviceId))
}

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug)
}

export function getServiceById(id: string): Service | undefined {
  return SERVICES.find((service) => service.id === id)
}

export function getRelatedServices(service: Service): Service[] {
  return service.relatedServiceIds
    .map((id) => getServiceById(id))
    .filter((item): item is Service => Boolean(item))
}

export function getIndustryById(id: IndustryId): Industry | undefined {
  return INDUSTRIES.find((industry) => industry.id === id)
}

export function getArticleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug)
}

export function getRelatedArticles(article: Article): Article[] {
  return article.relatedArticleIds
    .map((id) => ARTICLES.find((item) => item.id === id))
    .filter((item): item is Article => Boolean(item))
}

export function getCareerBySlug(slug: string): CareerPosition | undefined {
  return CAREER_POSITIONS.find((position) => position.slug === slug)
}

/**
 * Ellenőrzi az összes tartalmi entitás hivatkozási és adatszintű integritását.
 * Vitest egységtesztben automatikusan futtatjuk, hogy új tartalom hozzáadásakor se keletkezzen hiba.
 */
export function validateContentConsistency(): string[] {
  const errors: string[] = []

  const serviceIds = new Set(SERVICES.map((s) => s.id))
  const serviceSlugs = new Set<string>()
  for (const service of SERVICES) {
    if (serviceSlugs.has(service.slug)) {
      errors.push(`Duplicate service slug: ${service.slug}`)
    }
    serviceSlugs.add(service.slug)
    if (!service.title.hu.trim() || !service.title.en.trim()) {
      errors.push(`Missing bilingual title for service ${service.id}`)
    }
  }

  const projectIds = new Set<string>()
  const projectSlugs = new Set<string>()
  for (const project of PROJECTS) {
    if (projectIds.has(project.id)) errors.push(`Duplicate project id: ${project.id}`)
    projectIds.add(project.id)

    if (projectSlugs.has(project.slug)) errors.push(`Duplicate project slug: ${project.slug}`)
    projectSlugs.add(project.slug)

    if (project.floorArea <= 0 || project.siteArea <= 0) {
      errors.push(`Non-positive area on project ${project.id}`)
    }
    if (!project.title.hu.trim() || !project.title.en.trim()) {
      errors.push(`Missing bilingual title for project ${project.id}`)
    }
    for (const sId of project.serviceIds) {
      if (!serviceIds.has(sId)) {
        errors.push(`Unknown serviceId "${sId}" referenced by project ${project.id}`)
      }
    }
    if (!project.coverImage.src.startsWith('/images/')) {
      errors.push(`Invalid coverImage path on project ${project.id}: ${project.coverImage.src}`)
    }
    for (const img of project.gallery) {
      if (!img.src.startsWith('/images/')) {
        errors.push(`Invalid gallery image path on project ${project.id}: ${img.src}`)
      }
    }

    const timelineIssues = validateProjectTimelineIntegrity(project)
    errors.push(...timelineIssues)
  }

  for (const project of PROJECTS) {
    for (const relId of project.relatedProjectIds) {
      if (!projectIds.has(relId)) {
        errors.push(`Unknown relatedProjectId "${relId}" on project ${project.id}`)
      }
    }
  }

  const articleIds = new Set(ARTICLES.map((a) => a.id))
  for (const article of ARTICLES) {
    for (const relId of article.relatedArticleIds) {
      if (!articleIds.has(relId)) {
        errors.push(`Unknown relatedArticleId "${relId}" on article ${article.id}`)
      }
    }
    for (const sId of article.relatedServiceIds) {
      if (!serviceIds.has(sId)) {
        errors.push(`Unknown serviceId "${sId}" on article ${article.id}`)
      }
    }
  }

  return errors
}
