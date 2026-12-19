import type { H3Event } from 'h3'
import { takeForgeKeyLimit } from './forgeSupabase'

/** Hourly caps on new drafts, on top of the per-address limit each route already takes. */
export const draftLimits = {
  /** Same sender address per form: stops repeated or duplicate submissions from rotating IPs. */
  perEmail: 4,
  /** Whole site: bounds database growth under a distributed burst. */
  siteDrafts: 200,
  /** Whole site, drafts that receive upload URLs: bounds storage cost (up to 50 MB each). */
  siteUploadDrafts: 60,
}

export async function takeDraftLimits(event: H3Event, form: string, email: string, withUploads: boolean) {
  await takeForgeKeyLimit(event, `email:${form}`, email, draftLimits.perEmail)
  await takeForgeKeyLimit(event, 'drafts', null, draftLimits.siteDrafts)
  if (withUploads) await takeForgeKeyLimit(event, 'upload-drafts', null, draftLimits.siteUploadDrafts)
}
