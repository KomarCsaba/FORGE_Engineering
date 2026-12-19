import { createHash, timingSafeEqual } from 'node:crypto'
import type { InquiryDocument } from '../../../../app/types/inquiries'
import { finalizeInquirySchema } from '../../../../app/utils/inquirySchema'
import { forgeRequest, requireSameOrigin, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { verifyUploadedDocuments } from '../../../utils/forgeFiles'
import { deliverSoon, enqueueRecordEmails } from '../../../utils/forgeOutbox'

interface DraftRow {
  id: string
  reference: string
  state: 'draft' | 'submitted'
  token_hash: string
  expires_at: string
  documents: InquiryDocument[]
}

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const result = finalizeInquirySchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid submission token' })
  const { id, token } = result.data
  await takeForgeRateLimit(event, 'finalize', 40)
  const rows = await forgeRequest<DraftRow[]>(event,
    `/rest/v1/forge_inquiries?id=eq.${id}&select=id,reference,state,token_hash,expires_at,documents`)
  const row = rows[0]
  const hash = createHash('sha256').update(token).digest()
  if (!row || !/^[a-f0-9]{64}$/.test(row.token_hash) || !timingSafeEqual(hash, Buffer.from(row.token_hash, 'hex'))) {
    throw createError({ statusCode: 404, statusMessage: 'Submission not found' })
  }
  if (row.state === 'submitted') {
    // A retry after a lost response re-queues idempotently; nothing is sent twice.
    if (await enqueueRecordEmails(event, 'inquiry', id)) deliverSoon(event)
    return { reference: row.reference }
  }
  if (Date.parse(row.expires_at) < Date.now()) throw createError({ statusCode: 410, statusMessage: 'Submission expired' })
  await verifyUploadedDocuments(event, id, row.documents)
  const now = new Date().toISOString()
  const updated = await forgeRequest<{ id: string }[]>(event, `/rest/v1/forge_inquiries?id=eq.${id}&state=eq.draft&expires_at=gt.now`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: { state: 'submitted', submitted_at: now, updated_at: now },
  })
  // A draft that expired between the check above and this write is never submitted.
  if (!updated?.length) throw createError({ statusCode: 410, statusMessage: 'Submission expired' })
  if (await enqueueRecordEmails(event, 'inquiry', id)) deliverSoon(event)
  return { reference: row.reference }
})
