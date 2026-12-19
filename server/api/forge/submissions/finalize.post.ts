import { createHash, timingSafeEqual } from 'node:crypto'
import type { InquiryDocument } from '../../../../app/types/inquiries'
import type { SubmissionKind } from '../../../../app/types/submissions'
import { finalizeInquirySchema } from '../../../../app/utils/inquirySchema'
import { forgeRequest, inquiryBucket, requireSameOrigin } from '../../../utils/forgeSupabase'
import { requireSubmissionEnabled } from '../../../utils/forgeSubmissions'
import { deliverSoon, enqueueRecordEmails } from '../../../utils/forgeOutbox'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const result = finalizeInquirySchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid submission token' })
  const { id, token } = result.data
  const rows = await forgeRequest<{ reference: string; kind: SubmissionKind; state: string; token_hash: string; expires_at: string; documents: InquiryDocument[] }[]>(event,
    `/rest/v1/forge_submissions?id=eq.${id}&select=reference,kind,state,token_hash,expires_at,documents`)
  const row = rows[0]
  if (!row || !/^[a-f0-9]{64}$/.test(row.token_hash) || !timingSafeEqual(createHash('sha256').update(token).digest(), Buffer.from(row.token_hash, 'hex'))) {
    throw createError({ statusCode: 404, statusMessage: 'Submission not found' })
  }
  requireSubmissionEnabled(event, row.kind)
  if (row.state === 'submitted') {
    if (await enqueueRecordEmails(event, row.kind, id)) deliverSoon(event)
    return { reference: row.reference }
  }
  if (Date.parse(row.expires_at) < Date.now()) throw createError({ statusCode: 410, statusMessage: 'Submission expired' })
  if (row.documents.length) {
    const objects = await forgeRequest<{ name: string; metadata?: { size?: number | string } }[]>(event, `/storage/v1/object/list/${inquiryBucket}`,
      { method: 'POST', body: { prefix: id, limit: 10, offset: 0 } })
    if (!row.documents.every(doc => objects.some(obj => obj.name === doc.path.split('/').pop() && Number(obj.metadata?.size) === doc.sizeBytes))) {
      throw createError({ statusCode: 409, statusMessage: 'CV upload incomplete' })
    }
  }
  const now = new Date().toISOString()
  await forgeRequest(event, `/rest/v1/forge_submissions?id=eq.${id}&state=eq.draft`, {
    method: 'PATCH', body: { state: 'submitted', submitted_at: now, updated_at: now },
  })
  if (await enqueueRecordEmails(event, row.kind, id)) deliverSoon(event)
  return { reference: row.reference }
})
