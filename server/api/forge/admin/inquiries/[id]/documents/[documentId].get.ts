import { z } from 'zod'
import type { InquiryDocument } from '../../../../../../../app/types/inquiries'
import { auditStaff, requireForgeStaff } from '../../../../../../utils/forgeStaff'
import { forgeRequest, inquiryBucket, storagePath, storageSignedUrl } from '../../../../../../utils/forgeSupabase'

export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event, { area: 'quotes', action: 'download' })
  const ids = z.object({ id: z.string().uuid(), documentId: z.string().uuid() }).safeParse(getRouterParams(event))
  if (!ids.success) throw createError({ statusCode: 400, statusMessage: 'Invalid document' })
  const rows = await forgeRequest<{ documents: InquiryDocument[] }[]>(event,
    `/rest/v1/forge_inquiries?state=eq.submitted&id=eq.${ids.data.id}&select=documents`)
  const document = rows[0]?.documents.find(doc => doc.id === ids.data.documentId)
  if (!document) throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  await auditStaff(event, staff.id, 'document_download', 'inquiry', ids.data.id, { document_id: document.id })
  const result = await forgeRequest<{ signedURL: string }>(event,
    `/storage/v1/object/sign/${inquiryBucket}/${storagePath(document.path)}`,
    { method: 'POST', body: { expiresIn: 60 } })
  const url = storageSignedUrl(event, result.signedURL)
  url.searchParams.set('download', document.name)
  return { url: url.toString() }
})
