import type { ContentCollection } from '../types/cms'

/**
 * Form layout of each content type for the dashboard editor. Field names match the content
 * types in app/types/domain.ts; validation lives in contentSchema.ts.
 */
export type ContentField =
  | { key: string; kind: 'text' | 'textarea' | 'date' | 'email'; optional?: boolean }
  | { key: string; kind: 'localized' | 'localizedArea'; optional?: boolean }
  | { key: string; kind: 'localizedList' }
  | { key: string; kind: 'number'; step?: number }
  | { key: string; kind: 'boolean' }
  | { key: string; kind: 'select'; options: readonly string[] }
  /** Image address (string), chosen from the media library. */
  | { key: string; kind: 'image'; optional?: boolean }
  /** Image with alt text, caption, category and size. */
  | { key: string; kind: 'galleryImage' }
  /** IDs of other items. */
  | { key: string; kind: 'refs'; collection: ContentCollection | 'competencies' }
  | { key: string; kind: 'group'; fields: ContentField[] }
  | { key: string; kind: 'list'; fields: ContentField[]; idPrefix?: string }

const status = ['planned', 'in_progress', 'completed'] as const
const industryIds = ['logistics', 'industrial_manufacturing', 'commercial', 'office', 'residential', 'infrastructure', 'renovation'] as const

const imageFields: ContentField[] = [
  { key: 'src', kind: 'image' },
  { key: 'alt', kind: 'localized' },
  { key: 'caption', kind: 'localized' },
  { key: 'category', kind: 'select', options: ['exterior', 'construction', 'structure', 'interior', 'completed', 'technical'] },
  { key: 'width', kind: 'number' },
  { key: 'height', kind: 'number' },
  { key: 'id', kind: 'text' },
]
export const galleryImageFields = imageFields

const head = (slug = true): ContentField[] => [
  { key: 'code', kind: 'text' },
  ...(slug ? [{ key: 'slug', kind: 'text' } as const] : []),
  { key: 'title', kind: 'localized' },
]

export const contentFields: Record<ContentCollection, ContentField[]> = {
  projects: [
    ...head(),
    { key: 'subtitle', kind: 'localized' },
    { key: 'description', kind: 'localizedArea' },
    { key: 'featured', kind: 'boolean' },
    { key: 'status', kind: 'select', options: status },
    { key: 'industry', kind: 'select', options: industryIds },
    { key: 'projectType', kind: 'select', options: ['industrial_facility', 'logistics_hub', 'commercial_complex', 'office_campus', 'residential_development', 'industrial_retrofit', 'technical_facility'] },
    { key: 'region', kind: 'select', options: ['central_hungary', 'western_transdanubia', 'northern_hungary', 'southern_great_plain', 'eastern_hungary'] },
    { key: 'location', kind: 'localized' },
    { key: 'floorArea', kind: 'number' },
    { key: 'siteArea', kind: 'number' },
    { key: 'startDate', kind: 'date' },
    { key: 'completionDate', kind: 'date' },
    { key: 'totalMonths', kind: 'number' },
    { key: 'serviceIds', kind: 'refs', collection: 'services' },
    { key: 'coverImage', kind: 'galleryImage' },
    { key: 'scope', kind: 'localizedList' },
    { key: 'objectives', kind: 'localizedList' },
    { key: 'baselineContext', kind: 'localizedArea' },
    { key: 'clientNeeds', kind: 'localizedArea' },
    { key: 'technicalApproach', kind: 'localizedArea' },
    { key: 'challenges', kind: 'list', idPrefix: 'ch', fields: [
      { key: 'id', kind: 'text' }, { key: 'title', kind: 'localized' }, { key: 'challenge', kind: 'localizedArea' }, { key: 'solution', kind: 'localizedArea' },
    ] },
    { key: 'outcomes', kind: 'group', fields: [
      { key: 'summary', kind: 'localizedArea' }, { key: 'highlights', kind: 'localizedList' }, { key: 'conceptualNote', kind: 'localizedArea' },
    ] },
    { key: 'phases', kind: 'list', idPrefix: 'ph', fields: [
      { key: 'id', kind: 'text' }, { key: 'code', kind: 'text' }, { key: 'title', kind: 'localized' }, { key: 'track', kind: 'localized' },
      { key: 'startMonth', kind: 'number' }, { key: 'durationMonths', kind: 'number' }, { key: 'status', kind: 'select', options: status },
      { key: 'summary', kind: 'localizedArea' }, { key: 'deliverables', kind: 'localizedList' },
    ] },
    { key: 'milestones', kind: 'list', idPrefix: 'ms', fields: [
      { key: 'id', kind: 'text' }, { key: 'date', kind: 'date' }, { key: 'monthOffset', kind: 'number' }, { key: 'status', kind: 'select', options: status },
      { key: 'title', kind: 'localized' }, { key: 'description', kind: 'localizedArea' }, { key: 'image', kind: 'image', optional: true },
    ] },
    { key: 'technicalSpecifications', kind: 'list', idPrefix: 'spec', fields: [
      { key: 'id', kind: 'text' }, { key: 'group', kind: 'select', options: ['dimensions', 'structure', 'systems', 'timeline'] },
      { key: 'label', kind: 'localized' }, { key: 'value', kind: 'localized' }, { key: 'unit', kind: 'text', optional: true },
    ] },
    { key: 'gallery', kind: 'list', idPrefix: 'img', fields: imageFields },
    { key: 'relatedProjectIds', kind: 'refs', collection: 'projects' },
  ],
  services: [
    ...head(),
    { key: 'shortTitle', kind: 'localized' },
    { key: 'summary', kind: 'localizedArea' },
    { key: 'problemStatement', kind: 'localizedArea' },
    { key: 'description', kind: 'localizedArea' },
    { key: 'image', kind: 'galleryImage' },
    { key: 'responsibilities', kind: 'localizedList' },
    { key: 'applicationAreas', kind: 'localizedList' },
    { key: 'processSteps', kind: 'list', fields: [{ key: 'step', kind: 'text' }, { key: 'title', kind: 'localized' }, { key: 'description', kind: 'localizedArea' }] },
    { key: 'faqs', kind: 'list', idPrefix: 'faq', fields: [{ key: 'id', kind: 'text' }, { key: 'question', kind: 'localized' }, { key: 'answer', kind: 'localizedArea' }] },
    { key: 'relatedCompetencyIds', kind: 'refs', collection: 'competencies' },
    { key: 'relatedServiceIds', kind: 'refs', collection: 'services' },
  ],
  industries: [
    { key: 'code', kind: 'text' },
    { key: 'name', kind: 'localized' },
    { key: 'description', kind: 'localizedArea' },
    { key: 'focusAreas', kind: 'localizedList' },
  ],
  team: [
    { key: 'code', kind: 'text' },
    { key: 'name', kind: 'text' },
    { key: 'monogram', kind: 'text' },
    { key: 'role', kind: 'localized' },
    { key: 'department', kind: 'localized' },
    { key: 'bio', kind: 'localizedArea' },
    { key: 'portrait', kind: 'image' },
    { key: 'competencies', kind: 'localizedList' },
    { key: 'relatedServiceIds', kind: 'refs', collection: 'services' },
  ],
  careers: [
    ...head(),
    { key: 'department', kind: 'localized' },
    { key: 'departmentId', kind: 'select', options: ['engineering', 'management', 'site', 'bim'] },
    { key: 'location', kind: 'localized' },
    { key: 'employmentType', kind: 'localized' },
    { key: 'experienceLevel', kind: 'localized' },
    { key: 'summary', kind: 'localizedArea' },
    { key: 'responsibilities', kind: 'localizedList' },
    { key: 'requirements', kind: 'localizedList' },
    { key: 'offers', kind: 'localizedList' },
    { key: 'relatedServiceIds', kind: 'refs', collection: 'services' },
  ],
  articles: [
    ...head(),
    { key: 'excerpt', kind: 'localizedArea' },
    { key: 'category', kind: 'localized' },
    { key: 'categoryId', kind: 'select', options: ['industrial', 'coordination', 'bim', 'lifecycle', 'logistics', 'retrofit'] },
    { key: 'publishedAt', kind: 'date' },
    { key: 'readingTimeMinutes', kind: 'number' },
    { key: 'coverImage', kind: 'galleryImage' },
    { key: 'sections', kind: 'list', fields: [{ key: 'heading', kind: 'localized' }, { key: 'paragraphs', kind: 'localizedList' }, { key: 'keyTakeaway', kind: 'localizedArea', optional: true }] },
    { key: 'relatedArticleIds', kind: 'refs', collection: 'articles' },
    { key: 'relatedServiceIds', kind: 'refs', collection: 'services' },
  ],
  settings: [
    { key: 'contact', kind: 'group', fields: [
      { key: 'email', kind: 'email' }, { key: 'phone', kind: 'text' }, { key: 'city', kind: 'localized' },
      { key: 'address', kind: 'localized' }, { key: 'hours', kind: 'localized' }, { key: 'coordinates', kind: 'text' },
    ] },
  ],
}

/** An empty value of the right shape for a new field or list entry. */
export function emptyValue(field: ContentField): unknown {
  switch (field.kind) {
    case 'localized': case 'localizedArea': return { hu: '', en: '' }
    case 'localizedList': return { hu: [], en: [] }
    case 'number': return 0
    case 'boolean': return false
    case 'select': return field.options[0]
    case 'refs': return []
    case 'list': return []
    case 'group': return emptyItem(field.fields)
    case 'galleryImage': return emptyItem(imageFields)
    default: return ''
  }
}

export function emptyItem(fields: ContentField[]): Record<string, unknown> {
  const item: Record<string, unknown> = {}
  for (const field of fields) if (!('optional' in field && field.optional)) item[field.key] = emptyValue(field)
  return item
}

/** A new item of a collection with every required field present. */
export function newContentItem(collection: ContentCollection, id: string): Record<string, unknown> {
  return { id, ...emptyItem(contentFields[collection]) }
}
