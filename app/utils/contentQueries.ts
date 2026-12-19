import type { Article, CareerPosition, Industry, Project, Service } from '../types/domain'

/** Lookups over whichever content is loaded (built-in, published or a preview draft). */

export const byId = <T extends { id: string }>(items: readonly T[], id: string) => items.find(item => item.id === id)
export const bySlug = <T extends { slug: string }>(items: readonly T[], slug: string) => items.find(item => item.slug === slug)
export const pickByIds = <T extends { id: string }>(items: readonly T[], ids: readonly string[]) =>
  ids.map(id => byId(items, id)).filter((item): item is T => Boolean(item))

export function relatedProjects(projects: readonly Project[], project: Project, limit = 3): Project[] {
  const explicit = pickByIds(projects, project.relatedProjectIds).filter(item => item.id !== project.id)
  if (explicit.length >= limit) return explicit.slice(0, limit)
  const fallback = projects.filter(candidate =>
    candidate.id !== project.id
    && !explicit.some(e => e.id === candidate.id)
    && (candidate.industry === project.industry
      || candidate.projectType === project.projectType
      || candidate.serviceIds.some(s => project.serviceIds.includes(s))))
  return [...explicit, ...fallback].slice(0, limit)
}

export const projectsByService = (projects: readonly Project[], serviceId: string) => projects.filter(project => project.serviceIds.includes(serviceId))
export const featuredProjects = (projects: readonly Project[]) => projects.filter(project => project.featured)
export const relatedServices = (services: readonly Service[], service: Service) => pickByIds(services, service.relatedServiceIds)
export const relatedArticles = (articles: readonly Article[], article: Article) => pickByIds(articles, article.relatedArticleIds)
export const industryById = (industries: readonly Industry[], id: string) => byId(industries, id)
export const careerBySlug = (careers: readonly CareerPosition[], slug: string) => bySlug(careers, slug)
