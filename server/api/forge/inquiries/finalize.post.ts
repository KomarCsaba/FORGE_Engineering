import { createHash, timingSafeEqual } from 'node:crypto'
import type { InquiryDocument } from '../../../../app/types/inquiries'
import { finalizeInquirySchema } from '../../../../app/utils/inquirySchema'
import { forgeRequest, inquiryBucket, requireSameOrigin } from '../../../utils/forgeSupabase'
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
  if (row.documents.length) {
    const objects = await forgeRequest<{ name: string; metadata?: { size?: number | string } }[]>(event,
      `/storage/v1/object/list/${inquiryBucket}`,
      { method: 'POST', body: { prefix: id, limit: 100, offset: 0 } })
    if (!row.documents.every(doc => objects.some(obj => obj.name === doc.path.split('/').pop()
      && Number(obj.metadata?.size) === doc.sizeBytes))) {
      throw createError({ statusCode: 409, statusMessage: 'Not all document uploads have completed' })
    }
  }
  const now = new Date().toISOString()
  await forgeRequest(event, `/rest/v1/forge_inquiries?id=eq.${id}&state=eq.draft`, {
    method: 'PATCH',
    body: { state: 'submitted', submitted_at: now, updated_at: now },
  })
  if (await enqueueRecordEmails(event, 'inquiry', id)) deliverSoon(event)
  return { reference: row.reference }
})
