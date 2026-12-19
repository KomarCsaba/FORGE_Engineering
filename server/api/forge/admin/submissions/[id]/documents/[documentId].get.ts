import { z } from 'zod'
import type { InquiryDocument } from '../../../../../../../app/types/inquiries'
import { assertStaffArea, auditStaff, requireForgeStaff } from '../../../../../../utils/forgeStaff'
import type { SubmissionKind } from '../../../../../../../app/types/submissions'
import { forgeRequest, inquiryBucket, storagePath, storageSignedUrl } from '../../../../../../utils/forgeSupabase'

export default defineEventHandler(async (event) => {
  const staff = await requireForgeStaff(event)
  const ids = z.object({ id: z.string().uuid(), documentId: z.string().uuid() }).safeParse(getRouterParams(event))
  if (!ids.success) throw createError({ statusCode: 400, statusMessage: 'Invalid document' })
  const target = await forgeRequest<{ kind: SubmissionKind }[]>(event, `/rest/v1/forge_submissions?id=eq.${ids.data.id}&state=eq.submitted&select=kind&limit=1`)
  if (!target[0]) throw createError({ statusCode: 404, statusMessage: 'Submission not found' })
  assertStaffArea(staff, target[0].kind, 'download')
  const rows = await forgeRequest<{ documents: InquiryDocument[] }[]>(event,
    `/rest/v1/forge_submissions?state=eq.submitted&id=eq.${ids.data.id}&kind=eq.${target[0].kind}&select=documents`)
  const doc = rows[0]?.documents.find(item => item.id === ids.data.documentId)
  if (!doc) throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  await auditStaff(event, staff.id, 'document_download', target[0].kind, ids.data.id, { document_id: doc.id })
  const result = await forgeRequest<{ signedURL: string }>(event, `/storage/v1/object/sign/${inquiryBucket}/${storagePath(doc.path)}`,
    { method: 'POST', body: { expiresIn: 60 } })
  const url = storageSignedUrl(event, result.signedURL)
  url.searchParams.set('download', doc.name)
  return { url: url.toString() }
})
