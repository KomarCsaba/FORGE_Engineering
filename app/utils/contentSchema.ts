import { z } from 'zod'
import type { ContentBundle, ContentCollection, ContentIssue } from '../types/cms'
import type { Project } from '../types/domain'
import { validateProjectTimelineIntegrity } from './timeline'

/**
 * Validation for staff-edited content. Every saved draft must match its collection's shape;
 * publishing additionally checks links between items (see validateContentBundle).
 */

const required = (max: number) => z.string().trim().min(1).max(max)
/** Both languages are required for every visible text. */
const text = (max = 4000) => z.object({ hu: required(max), en: required(max) })
const list = (max = 30, itemMax = 600) => z.object({ hu: z.array(required(itemMax)).max(max), en: z.array(required(itemMax)).max(max) })
  .refine(value => value.hu.length === value.en.length, 'Hungarian and English lists must have the same number of items')

export const itemIdPattern = /^[a-z0-9][a-z0-9_-]{0,79}$/
const itemId = z.string().regex(itemIdPattern, 'Use lowercase letters, digits, - and _ (max 80)')
const partId = z.string().trim().min(1).max(80).regex(/^[\w-]+$/)
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const slug = z.string().max(120).regex(slugPattern, 'Use lowercase letters, digits and single hyphens')
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').refine(value => !Number.isNaN(Date.parse(value)), 'Invalid date')
const code = z.string().trim().min(1).max(40)
const ids = (max = 30) => z.array(itemId).max(max).refine(values => new Set(values).size === values.length, 'Duplicate reference')

/** Built-in site images under /images/ or uploaded media library files under /media/. */
export const imageSrcPattern = /^\/(images\/[\w./-]+\.(jpg|jpeg|png|webp|svg)|media\/[0-9a-f-]{36}\.(jpg|png|webp))$/
const imageSrc = z.string().regex(imageSrcPattern, 'Use an image from the media library')
const status = z.enum(['planned', 'in_progress', 'completed'])

const image = z.object({
  id: partId,
  src: imageSrc,
  alt: text(300),
  caption: text(400),
  category: z.enum(['exterior', 'construction', 'structure', 'interior', 'completed', 'technical']),
  width: z.number().int().min(1).max(10000),
  height: z.number().int().min(1).max(10000),
})

const industryIds = ['logistics', 'industrial_manufacturing', 'commercial', 'office', 'residential', 'infrastructure', 'renovation'] as const

export const projectSchema = z.object({
  id: itemId,
  code,
  slug,
  title: text(200),
  subtitle: text(300),
  description: text(),
  industry: z.enum(industryIds),
  projectType: z.enum(['industrial_facility', 'logistics_hub', 'commercial_complex', 'office_campus', 'residential_development', 'industrial_retrofit', 'technical_facility']),
  serviceIds: ids(),
  location: text(200),
  region: z.enum(['central_hungary', 'western_transdanubia', 'northern_hungary', 'southern_great_plain', 'eastern_hungary']),
  floorArea: z.number().positive().max(10_000_000),
  siteArea: z.number().positive().max(100_000_000),
  startDate: isoDate,
  completionDate: isoDate,
  totalMonths: z.number().int().positive().max(240),
  status,
  scope: list(),
  objectives: list(),
  baselineContext: text(),
  clientNeeds: text(),
  technicalApproach: text(),
  challenges: z.array(z.object({ id: partId, title: text(200), challenge: text(), solution: text() })).max(20),
  outcomes: z.object({ summary: text(), highlights: list(), conceptualNote: text() }),
  phases: z.array(z.object({
    id: partId, code, title: text(200), track: text(200),
    startMonth: z.number().min(0).max(240), durationMonths: z.number().positive().max(240),
    status, summary: text(), deliverables: list(),
  })).max(30),
  milestones: z.array(z.object({
    id: partId, date: isoDate, monthOffset: z.number().min(0).max(240), title: text(200), description: text(),
    status, image: imageSrc.optional(),
  })).max(40),
  technicalSpecifications: z.array(z.object({
    id: partId, label: text(200), value: text(200), unit: z.string().max(20).optional(),
    group: z.enum(['dimensions', 'structure', 'systems', 'timeline']),
  })).max(60),
  coverImage: image,
  gallery: z.array(image).max(40),
  featured: z.boolean(),
  relatedProjectIds: ids(12),
})

export const industrySchema = z.object({
  id: z.enum(industryIds),
  code,
  name: text(200),
  description: text(),
  focusAreas: list(),
})

export const serviceSchema = z.object({
  id: itemId,
  code,
  slug,
  title: text(200),
  shortTitle: text(80),
  summary: text(600),
  problemStatement: text(),
  description: text(),
  image,
  responsibilities: list(),
  applicationAreas: list(),
  processSteps: z.array(z.object({ step: z.string().trim().min(1).max(20), title: text(200), description: text() })).max(20),
  relatedCompetencyIds: ids(),
  relatedServiceIds: ids(),
  faqs: z.array(z.object({ id: partId, question: text(400), answer: text() })).max(30),
})

export const teamSchema = z.object({
  id: itemId,
  code,
  name: required(120),
  monogram: z.string().trim().min(1).max(4),
  role: text(200),
  department: text(200),
  bio: text(),
  competencies: list(),
  relatedServiceIds: ids(),
  portrait: imageSrc,
})

export const careerSchema = z.object({
  id: itemId,
  code,
  slug,
  title: text(200),
  department: text(200),
  departmentId: z.enum(['engineering', 'management', 'site', 'bim']),
  location: text(200),
  employmentType: text(120),
  experienceLevel: text(120),
  summary: text(),
  responsibilities: list(),
  requirements: list(),
  offers: list(),
  relatedServiceIds: ids(),
})

export const articleSchema = z.object({
  id: itemId,
  code,
  slug,
  title: text(200),
  excerpt: text(600),
  category: text(120),
  categoryId: z.enum(['industrial', 'coordination', 'bim', 'lifecycle', 'logistics', 'retrofit']),
  publishedAt: isoDate,
  readingTimeMinutes: z.number().int().min(1).max(120),
  coverImage: image,
  sections: z.array(z.object({ heading: text(300), paragraphs: list(40, 4000), keyTakeaway: text(600).optional() })).min(1).max(40),
  relatedArticleIds: ids(12),
  relatedServiceIds: ids(),
})

export const settingsSchema = z.object({
  id: z.literal('site'),
  contact: z.object({
    email: z.string().trim().email().max(254),
    phone: required(60),
    city: text(200),
    address: text(300),
    hours: text(200),
    coordinates: z.string().trim().max(80),
  }),
})

export const contentSchemas = {
  services: serviceSchema,
  industries: industrySchema,
  projects: projectSchema,
  team: teamSchema,
  careers: careerSchema,
  articles: articleSchema,
  settings: settingsSchema,
} satisfies Record<ContentCollection, z.ZodType>

/** Checks one item's shape. Returns readable messages with the field path, or an empty list. */
export function validateContentItem(collection: ContentCollection, data: unknown): string[] {
  const result = contentSchemas[collection].safeParse(data)
  return result.success ? [] : result.error.issues.slice(0, 50).map(issue => `${issue.path.join('.') || 'item'}: ${issue.message}`)
}

/**
 * Checks links between items of a complete bundle: unique slugs, references to items that exist
 * (published, when checking what visitors will see), and project timelines.
 */
export function validateContentBundle(bundle: ContentBundle, competencyIds: readonly string[] = []): ContentIssue[] {
  const issues: ContentIssue[] = []
  const add = (collection: ContentCollection, id: string, message: string) => issues.push({ collection, id, message })
  const idSet = (items: { id: string }[]) => new Set(items.map(item => item.id))
  const services = idSet(bundle.services)
  const projects = idSet(bundle.projects)
  const articles = idSet(bundle.articles)
  const industries = idSet(bundle.industries)
  const competencies = new Set(competencyIds)

  for (const collection of ['services', 'projects', 'careers', 'articles'] as const) {
    const seen = new Map<string, string>()
    for (const item of bundle[collection]) {
      const other = seen.get(item.slug)
      if (other) add(collection, item.id, `Address "${item.slug}" is also used by ${other}`)
      seen.set(item.slug, item.id)
    }
  }
  const refs = (collection: ContentCollection, id: string, field: string, values: string[], known: Set<string>, self?: string) => {
    for (const value of values) {
      if (value === self) add(collection, id, `${field} refers to the item itself`)
      else if (!known.has(value)) add(collection, id, `${field}: "${value}" does not exist or is not published`)
    }
  }
  for (const service of bundle.services) {
    refs('services', service.id, 'relatedServiceIds', service.relatedServiceIds, services, service.id)
    if (competencies.size) refs('services', service.id, 'relatedCompetencyIds', service.relatedCompetencyIds, competencies)
  }
  for (const project of bundle.projects) {
    refs('projects', project.id, 'serviceIds', project.serviceIds, services)
    refs('projects', project.id, 'relatedProjectIds', project.relatedProjectIds, projects, project.id)
    if (industries.size && !industries.has(project.industry)) add('projects', project.id, `industry: "${project.industry}" is not published`)
    for (const issue of validateProjectTimelineIntegrity(project as Project)) add('projects', project.id, issue)
  }
  for (const article of bundle.articles) {
    refs('articles', article.id, 'relatedArticleIds', article.relatedArticleIds, articles, article.id)
    refs('articles', article.id, 'relatedServiceIds', article.relatedServiceIds, services)
  }
  for (const member of bundle.team) refs('team', member.id, 'relatedServiceIds', member.relatedServiceIds, services)
  for (const career of bundle.careers) refs('careers', career.id, 'relatedServiceIds', career.relatedServiceIds, services)
  if (bundle.settings.length !== 1) add('settings', 'site', 'Exactly one settings record is required')
  return issues
}

/** Short title shown in the dashboard list. */
export function contentTitle(collection: ContentCollection, data: Record<string, unknown>): string {
  if (collection === 'settings') return 'Site settings'
  const value = (data.title ?? data.name) as { en?: string; hu?: string } | string | undefined
  return (typeof value === 'string' ? value : value?.en || value?.hu || '').slice(0, 200) || String(data.id ?? '')
}
