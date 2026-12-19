import type { InquiryDocument } from '../../../../app/types/inquiries'
import { requireForgeStaff } from '../../../utils/forgeStaff'
import { forgeRequest, inquiryBucket, requireSameOrigin } from '../../../utils/forgeSupabase'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  await requireForgeStaff(event)
  // Allow an extra hour for in-flight uploads after their signed URLs expire.
  const cutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const query = new URLSearchParams({ state: 'eq.draft', expires_at: `lt.${cutoff}`, select: 'id,documents', limit: '50' })
  const rows = await forgeRequest<{ id: string; documents: InquiryDocument[] }[]>(event, `/rest/v1/forge_inquiries?${query}`)
  let removed = 0
  for (const row of rows) {
    if (row.documents.length) await forgeRequest(event, `/storage/v1/object/${inquiryBucket}`, {
      method: 'DELETE', body: { prefixes: row.documents.map(doc => doc.path) },
    })
    await forgeRequest(event, `/rest/v1/forge_inquiries?id=eq.${row.id}&state=eq.draft`, { method: 'DELETE' })
    removed += 1
  }
  return { removed }
})
