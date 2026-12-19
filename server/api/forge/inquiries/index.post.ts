import { randomBytes, randomUUID, createHash } from 'node:crypto'
import { inquirySubmissionSchema } from '../../../../app/utils/inquirySchema'
import type { InquiryDocument, InquiryDraft } from '../../../../app/types/inquiries'
import { forgeRequest, inquiryBucket, requireSameOrigin, storagePath, storageSignedUrl, takeForgeRateLimit } from '../../../utils/forgeSupabase'
import { takeDraftLimits } from '../../../utils/forgeAbuse'
import { requireAcceptingSubmissions } from '../../../utils/forgeSubmissions'

export default defineEventHandler(async (event): Promise<InquiryDraft> => {
  requireSameOrigin(event)
  requireAcceptingSubmissions(event)
  const result = inquirySubmissionSchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, statusMessage: 'Invalid quotation information' })
  await takeForgeRateLimit(event, 'quote', 8)
  const { locale, selection } = result.data
  await takeDraftLimits(event, 'quote', selection.contact.email, selection.documents.length > 0)
  const { documents, ...payload } = selection
  const id = randomUUID()
  const token = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const reference = `FE-${new Date().getUTCFullYear()}-${id.replace(/-/g, '').slice(0, 12).toUpperCase()}`
  const files: InquiryDocument[] = documents.map(doc => {
    const fileId = randomUUID()
    return { id: fileId, name: doc.name, sizeBytes: doc.sizeBytes, path: `${id}/${fileId}${doc.extension}` }
  })
  await forgeRequest(event, '/rest/v1/forge_inquiries', {
    method: 'POST',
    body: {
      id, reference, locale, payload, documents: files,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    },
  })
  const uploads: InquiryDraft['uploads'] = []
  for (const [index, file] of files.entries()) {
    const signed = await forgeRequest<{ url: string }>(event,
      `/storage/v1/object/upload/sign/${inquiryBucket}/${storagePath(file.path)}`,
      { method: 'POST', body: {}, headers: { 'x-upsert': 'false' } })
    uploads.push({ clientId: documents[index]!.id, url: storageSignedUrl(event, signed.url).toString() })
  }
  return { id, token, uploads }
})
