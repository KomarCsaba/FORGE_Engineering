import type { InquiryDraft } from '~/types/inquiries'

/** Local draft cache prevents duplicate records after a failed upload/finalize response. */
export function useForgeSubmission() {
  const busy = ref(false)
  const error = ref('')
  const reference = ref('')
  let pending: { snapshot: string; draft: InquiryDraft; file?: File; uploaded: boolean } | undefined

  async function send(body: object, file?: File) {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    reference.value = ''
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        error.value = 'submissions.networkError'
        return false
      }
      const snapshot = JSON.stringify(body)
      if (!pending || pending.snapshot !== snapshot || pending.file !== file) {
        const draft = await $fetch<InquiryDraft>('/api/forge/submissions', {
          method: 'POST',
          body,
          timeout: 30000,
        })
        pending = { snapshot, draft, file, uploaded: false }
      }
      if (pending.draft.uploads.length && !pending.uploaded) {
        if (!file) throw new Error('Missing document')
        const formData = new FormData()
        formData.append('cacheControl', '0')
        formData.append('', new Blob([file], { type: 'application/octet-stream' }), file.name)
        const response = await fetch(pending.draft.uploads[0]!.url, { method: 'PUT', body: formData, headers: { 'x-upsert': 'false' }, signal: AbortSignal.timeout(120000) })
        if (!response.ok && response.status !== 409) {
          const failure = await response.json().catch(() => ({})) as { error?: string; code?: string }
          if (failure.error !== 'Duplicate' && failure.code !== 'ResourceAlreadyExists') {
            if ([400, 401, 403, 404].includes(response.status)) pending = undefined
            throw Object.assign(new Error('Upload failed'), { statusCode: response.status })
          }
        }
        pending.uploaded = true
      }
      const result = await $fetch<{ reference: string }>('/api/forge/submissions/finalize', {
        method: 'POST',
        body: { id: pending.draft.id, token: pending.draft.token },
        timeout: 30000,
      })
      reference.value = result.reference
      pending = undefined
      return true
    } catch (cause) {
      const code = (cause as { statusCode?: number }).statusCode
      if (code === 410 || code === 422) pending = undefined
      if (code === 409 && pending) pending.uploaded = false
      if (!code || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        error.value = 'submissions.networkError'
      } else {
        error.value = code === 429 ? 'inquiryLive.rateError' : code === 422 ? 'submissions.invalidFile' : code === 503 ? 'inquiryLive.unavailable' : 'submissions.error'
      }
      return false
    } finally { busy.value = false }
  }

  function reset() { pending = undefined; reference.value = ''; error.value = '' }
  return { busy, error, reference, send, reset }
}
