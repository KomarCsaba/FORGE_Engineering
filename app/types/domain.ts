/**
 * FORGE Engineering – központi tartalmi és üzleti adatmodellek.
 * Minden entitás szigorú TypeScript-típusokkal és kétnyelvű (HU/EN) mezőkkel rendelkezik.
 */

export type LocaleCode = 'hu' | 'en'

export interface LocalizedText {
  hu: string
  en: string
}

export interface LocalizedStringArray {
  hu: string[]
  en: string[]
}

export type ProjectStatus = 'planned' | 'in_progress' | 'completed'

export type IndustryId =
  | 'logistics'
  | 'industrial_manufacturing'
  | 'commercial'
  | 'office'
  | 'residential'
  | 'infrastructure'
  | 'renovation'

export type ProjectTypeId =
  | 'industrial_facility'
  | 'logistics_hub'
  | 'commercial_complex'
  | 'office_campus'
  | 'residential_development'
  | 'industrial_retrofit'
  | 'technical_facility'

export type RegionId =
  | 'central_hungary'
  | 'western_transdanubia'
  | 'northern_hungary'
  | 'southern_great_plain'
  | 'eastern_hungary'

export type ProjectSizeCategory = 'compact' | 'medium' | 'large' | 'mega'

export type GalleryImageCategory =
  | 'exterior'
  | 'construction'
  | 'structure'
  | 'interior'
  | 'completed'
  | 'technical'

export interface GalleryImage {
  id: string
  src: string
  alt: LocalizedText
  caption: LocalizedText
  category: GalleryImageCategory
  width: number
  height: number
}

export interface TechnicalSpecification {
  id: string
  label: LocalizedText
  value: LocalizedText
  unit?: string
  group: 'dimensions' | 'structure' | 'systems' | 'timeline'
}

export interface ProjectPhase {
  id: string
  code: string
  title: LocalizedText
  track: LocalizedText
  /** A projekt kezdetétől számított kezdőhónap (0-indexelt) az idővonal-pozíció számításához. */
  startMonth: number
  /** A fázis időtartama hónapokban a sávszélesség determinisztikus kiszámításához. */
  durationMonths: number
  status: ProjectStatus
  summary: LocalizedText
  deliverables: LocalizedStringArray
}

export interface ProjectMilestone {
  id: string
  date: string
  /** A projekt kezdetétől számított hónapeltolás a grafikus jelölő pozicionálásához. */
  monthOffset: number
  title: LocalizedText
  description: LocalizedText
  status: ProjectStatus
  image?: string
}

export interface ProjectChallenge {
  id: string
  title: LocalizedText
  challenge: LocalizedText
  solution: LocalizedText
}

export interface ProjectOutcome {
  summary: LocalizedText
  highlights: LocalizedStringArray
  conceptualNote: LocalizedText
}

export interface Project {
  id: string
  code: string
  slug: string
  title: LocalizedText
  subtitle: LocalizedText
  description: LocalizedText
  industry: IndustryId
  projectType: ProjectTypeId
  serviceIds: string[]
  location: LocalizedText
  region: RegionId
  /** Bruttó alapterület négyzetméterben. */
  floorArea: number
  /** Telekterület négyzetméterben. */
  siteArea: number
  startDate: string
  completionDate: string
  /** A beruházás teljes tervezett időtartama hónapokban. */
  totalMonths: number
  status: ProjectStatus
  scope: LocalizedStringArray
  objectives: LocalizedStringArray
  baselineContext: LocalizedText
  clientNeeds: LocalizedText
  technicalApproach: LocalizedText
  challenges: ProjectChallenge[]
  outcomes: ProjectOutcome
  phases: ProjectPhase[]
  milestones: ProjectMilestone[]
  technicalSpecifications: TechnicalSpecification[]
  coverImage: GalleryImage
  gallery: GalleryImage[]
  featured: boolean
  relatedProjectIds: string[]
}

export interface Industry {
  id: IndustryId
  code: string
  name: LocalizedText
  description: LocalizedText
  focusAreas: LocalizedStringArray
}

export interface FAQ {
  id: string
  question: LocalizedText
  answer: LocalizedText
}

export interface ServiceProcessStep {
  step: string
  title: LocalizedText
  description: LocalizedText
}

export interface Service {
  id: string
  code: string
  slug: string
  title: LocalizedText
  shortTitle: LocalizedText
  summary: LocalizedText
  problemStatement: LocalizedText
  description: LocalizedText
  image: GalleryImage
  responsibilities: LocalizedStringArray
  applicationAreas: LocalizedStringArray
  processSteps: ServiceProcessStep[]
  relatedCompetencyIds: string[]
  relatedServiceIds: string[]
  faqs: FAQ[]
}

export interface EngineeringCompetency {
  id: string
  code: string
  title: LocalizedText
  summary: LocalizedText
  details: LocalizedText
  deliverables: LocalizedStringArray
  relatedServiceIds: string[]
}

export interface BuildingLayerSpec {
  id: 'foundation' | 'structure' | 'facade' | 'roof' | 'mep' | 'electrical'
  code: string
  title: LocalizedText
  discipline: LocalizedText
  summary: LocalizedText
  keyElements: LocalizedStringArray
  coordinationFocus: LocalizedText
}

export interface TeamMember {
  id: string
  code: string
  name: string
  monogram: string
  role: LocalizedText
  department: LocalizedText
  bio: LocalizedText
  competencies: LocalizedStringArray
  relatedServiceIds: string[]
  portrait: string
}

export interface CareerPosition {
  id: string
  code: string
  slug: string
  title: LocalizedText
  department: LocalizedText
  departmentId: 'engineering' | 'management' | 'site' | 'bim'
  location: LocalizedText
  employmentType: LocalizedText
  experienceLevel: LocalizedText
  summary: LocalizedText
  responsibilities: LocalizedStringArray
  requirements: LocalizedStringArray
  offers: LocalizedStringArray
  relatedServiceIds: string[]
}

export interface ArticleSection {
  heading: LocalizedText
  paragraphs: LocalizedStringArray
  keyTakeaway?: LocalizedText
}

export interface Article {
  id: string
  code: string
  slug: string
  title: LocalizedText
  excerpt: LocalizedText
  category: LocalizedText
  categoryId: 'industrial' | 'coordination' | 'bim' | 'lifecycle' | 'logistics' | 'retrofit'
  publishedAt: string
  readingTimeMinutes: number
  coverImage: GalleryImage
  sections: ArticleSection[]
  relatedArticleIds: string[]
  relatedServiceIds: string[]
}
