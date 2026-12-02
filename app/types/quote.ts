/**
 * Az ajánlatkérési folyamat (8 lépéses B2B varázsló) és az előkészítési összesítő típusai.
 */

import type { LocalizedStringArray, LocalizedText, ProjectSizeCategory } from './domain'

export type QuoteProjectType =
  | 'industrial_facility'
  | 'logistics_hub'
  | 'commercial_property'
  | 'office_building'
  | 'residential_development'
  | 'renovation'
  | 'engineering_design'
  | 'other'

export type QuoteServiceOption =
  | 'design'
  | 'general_contracting'
  | 'structural_works'
  | 'project_management'
  | 'technical_coordination'
  | 'building_modernization'
  | 'cost_planning'

export type QuoteCurrentStatus =
  | 'site_selected'
  | 'land_acquisition'
  | 'existing_building'
  | 'concept_phase'
  | 'tender_preparation'

export type QuoteBudgetBand =
  | 'tier_1'
  | 'tier_2'
  | 'tier_3'
  | 'tier_4'
  | 'undecided'

export type QuoteReadinessStage =
  | 'initial_idea'
  | 'concept_ready'
  | 'design_in_progress'
  | 'execution_plans_ready'
  | 'contractor_selection'

export interface QuoteDocumentItem {
  id: string
  name: string
  sizeBytes: number
  extension: string
  mimeType: string
  category: 'sample' | 'local_demo'
  addedAt: string
}

export interface QuoteContactInfo {
  companyName: string
  contactName: string
  role: string
  email: string
  phone: string
  notes: string
}

export interface QuoteSelection {
  projectType: QuoteProjectType | ''
  services: QuoteServiceOption[]
  location: string
  floorArea: number | null
  siteArea: number | null
  currentStatus: QuoteCurrentStatus | ''
  plannedStart: string
  targetCompletion: string
  budgetBand: QuoteBudgetBand
  readiness: QuoteReadinessStage | ''
  documents: QuoteDocumentItem[]
  contact: QuoteContactInfo
}

export interface ReadinessPhasePreview {
  code: string
  title: LocalizedText
  status: 'completed_concept' | 'active_focus' | 'upcoming'
  note: LocalizedText
}

export interface ReadinessAssessment {
  sizeCategory: ProjectSizeCategory | 'unspecified'
  readinessStage: QuoteReadinessStage
  selectedServiceCount: number
  nextPhases: ReadinessPhasePreview[]
  recommendedDocuments: LocalizedStringArray
  coordinationFocus: LocalizedText
}
