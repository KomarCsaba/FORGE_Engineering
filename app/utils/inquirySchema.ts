import { z } from 'zod'
import { SITE_CONFIG } from '../config/site'
import { inquiryStatuses } from '../types/inquiries'
import { validateQuoteStepsRange } from './quoteValidation'
import { leadUpdateFields } from './leadSchema'

const fileSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9-]{1,100}$/),
  name: z.string().trim().min(1).max(200).refine(name => !name.includes('/') && !name.includes('\\') && Array.from(name).every(char => char.charCodeAt(0) >= 32 && char.charCodeAt(0) !== 127)),
  sizeBytes: z.number().int().positive().max(SITE_CONFIG.maxUploadFileSizeBytes),
  extension: z.enum(SITE_CONFIG.allowedUploadExtensions),
  mimeType: z.string().max(200),
  category: z.literal('local_demo'),
  addedAt: z.string().max(40),
}).refine(file => file.name.toLowerCase().endsWith(file.extension), 'Incorrect file extension')

export const inquirySubmissionSchema = z.object({
  locale: z.enum(['hu', 'en']),
  acknowledged: z.literal(true),
  selection: z.object({
    projectType: z.enum(['industrial_facility', 'logistics_hub', 'commercial_property', 'office_building', 'residential_development', 'renovation', 'engineering_design', 'other']),
    services: z.array(z.enum(['design', 'general_contracting', 'structural_works', 'project_management', 'technical_coordination', 'building_modernization', 'cost_planning'])).min(1).max(7),
    location: z.string().trim().min(2).max(250),
    floorArea: z.number().min(100).max(500000),
    siteArea: z.number().min(100).max(10_000_000).nullable(),
    currentStatus: z.enum(['site_selected', 'land_acquisition', 'existing_building', 'concept_phase', 'tender_preparation']),
    plannedStart: z.string().max(10),
    targetCompletion: z.string().max(10),
    budgetBand: z.enum(['tier_1', 'tier_2', 'tier_3', 'tier_4', 'undecided']),
    readiness: z.enum(['initial_idea', 'concept_ready', 'design_in_progress', 'execution_plans_ready', 'contractor_selection']),
    documents: z.array(fileSchema).max(SITE_CONFIG.maxUploadFileCount),
    contact: z.object({
      companyName: z.string().trim().min(2).max(200),
      contactName: z.string().trim().min(2).max(200),
      role: z.string().trim().min(2).max(200),
      email: z.string().trim().email().max(254),
      phone: z.string().trim().regex(/^[+\d\s()-]{6,24}$/),
      notes: z.string().trim().max(1500),
    }),
  }),
}).superRefine(({ selection }, ctx) => {
  const check = validateQuoteStepsRange(selection)
  if (!check.valid) ctx.addIssue({ code: 'custom', message: 'Invalid project information', path: ['selection'] })
  if (new Set(selection.documents.map(d => d.name.toLowerCase())).size !== selection.documents.length
    || new Set(selection.documents.map(d => d.id)).size !== selection.documents.length) {
    ctx.addIssue({ code: 'custom', message: 'Duplicate documents', path: ['selection', 'documents'] })
  }
  if (new Set(selection.services).size !== selection.services.length) {
    ctx.addIssue({ code: 'custom', message: 'Duplicate services', path: ['selection', 'services'] })
  }
})

export const finalizeInquirySchema = z.object({
  id: z.string().uuid(),
  token: z.string().regex(/^[a-f0-9]{64}$/),
})

export const staffLoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(1024),
})

export const staffUpdateSchema = z.object({
  status: z.enum(inquiryStatuses),
  staff_notes: z.string().trim().max(5000),
  updated_at: z.iso.datetime({ offset: true }),
  ...leadUpdateFields,
}).partial({ priority: true, assignee_id: true, follow_up_at: true })
