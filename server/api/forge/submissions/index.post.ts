import { randomBytes, randomUUID, createHash } from 'node:crypto'
import { submissionSchema } from '../../../../app/utils/submissionSchema'
import { publishedCollection } from '../../../utils/forgeContent'
import type { InquiryDocument, InquiryDraft } from '../../../../app/types/inquiries'
import { forgeRequest, inquiryBucket, requireSameOrigin, storagePath, storageSignedUrl, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { takeDraftLimits } from '../../../utils/forgeAbuse'
import { requireAcceptingSubmissions, requireSubmissionEnabled } from '../../../utils/forgeSubmissions'

export default defineEventHandler(async (event): Promise<InquiryDraft> => {
  requireSameOrigin(event)
  requireAcceptingSubmissions(event)
  const result = submissionSchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid submission' })
  const data = result.data
  requireSubmissionEnabled(event, data.kind)
  if (data.kind === 'career' && !(await publishedCollection(event, 'careers')).some(role => role.id === data.payload.position)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid position' })
  }
  await takeForgeRateLimit(event, data.kind, 6)
  await takeDraftLimits(event, data.kind, data.payload.email, data.kind === 'career' && !!data.cv)
  const id = randomUUID()
  const token = randomBytes(32).toString('hex')
  const documents: InquiryDocument[] = []
  if (data.kind === 'career' && data.cv) {
    const fileId = randomUUID()
    documents.push({ id: fileId, ...data.cv, path: `${id}/${fileId}.pdf` })
  }
  const reference = `${data.kind === 'contact' ? 'FC' : 'FA'}-${new Date().getUTCFullYear()}-${id.replace(/-/g, '').slice(0, 12).toUpperCase()}`
  await forgeRequest(event, '/rest/v1/forge_submissions', { method: 'POST', body: {
    id, reference, kind: data.kind, locale: data.locale, payload: data.payload, documents,
    token_hash: createHash('sha256').update(token).digest('hex'), expires_at: new Date(Date.now() + 7200000).toISOString(),
  } })
  const uploads: InquiryDraft['uploads'] = []
  for (const doc of documents) {
    const signed = await forgeRequest<{ url: string }>(event, `/storage/v1/object/upload/sign/${inquiryBucket}/${storagePath(doc.path)}`,
      { method: 'POST', body: {}, headers: { 'x-upsert': 'false' } })
    uploads.push({ clientId: doc.id, url: storageSignedUrl(event, signed.url).toString() })
  }
  return { id, token, uploads }
})
