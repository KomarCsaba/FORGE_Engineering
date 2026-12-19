import type { Article, CareerPosition, Industry, LocalizedText, Project, Service, TeamMember } from './domain'

/** Content the staff dashboard can edit. Engineering, process and sustainability pages stay in code. */
export const contentCollections = ['services', 'industries', 'projects', 'team', 'careers', 'articles', 'settings'] as const
export type ContentCollection = typeof contentCollections[number]
/** Collections with many items (settings is a single record). */
export type ListCollection = Exclude<ContentCollection, 'settings'>

/** Business and contact details shown across the site. */
export interface SiteSettings {
  id: 'site'
  contact: {
    email: string
    phone: string
    city: LocalizedText
    address: LocalizedText
    hours: LocalizedText
    coordinates: string
  }
}

export interface ContentBundle {
  services: Service[]
  industries: Industry[]
  projects: Project[]
  team: TeamMember[]
  careers: CareerPosition[]
  articles: Article[]
  settings: SiteSettings[]
}
export type ContentItem<C extends ContentCollection> = ContentBundle[C][number]

/** One row of the dashboard's content list. */
export interface ContentListEntry {
  collection: ContentCollection
  id: string
  title: string
  slug: string | null
  position: number
  version: number
  publishedVersion: number | null
  updatedAt: string
  publishedAt: string | null
}

export interface ContentRecord<T = unknown> extends ContentListEntry {
  draft: T
  published: T | null
}

export interface ContentRevision {
  id: string
  version: number
  action: 'created' | 'saved' | 'published' | 'unpublished' | 'restored' | 'deleted' | 'imported'
  actorId: string | null
  createdAt: string
}

export interface ContentIssue { collection: ContentCollection; id: string; message: string }

export interface MediaItem {
  id: string
  path: string
  url: string
  contentType: 'image/jpeg' | 'image/png' | 'image/webp'
  bytes: number
  width: number
  height: number
  alt: LocalizedText
  credit: string
  createdAt: string
}

/** Public address prefix of each collection's detail pages (without the /hu or /en locale). */
export const contentDetailBase: Partial<Record<ContentCollection, string>> = {
  projects: '/projects/',
  services: '/services/',
  articles: '/insights/',
}
