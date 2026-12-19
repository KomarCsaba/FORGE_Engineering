<script setup lang="ts">
import { Trash2, Upload } from '@lucide/vue'
import type { MediaItem } from '~/types/cms'

/**
 * Staff image library. Images are resized (longest side 2400 px) and re-encoded in the browser
 * before upload, which also strips camera metadata such as GPS location. Alternative text in
 * both languages and a credit are required for every image.
 */
const props = defineProps<{ pick?: boolean; canDelete: boolean }>()
const emit = defineEmits<{ picked: [MediaItem]; unauthorized: [] }>()
const { t } = useI18n()
const items = ref<MediaItem[]>([])
const busy = ref(false)
const error = ref('')
const message = ref('')
const file = ref<File | null>(null)
const altHu = ref('')
const altEn = ref('')
const credit = ref('')
const maxSide = 2400
const maxBytes = 5 * 1024 * 1024

function fail(cause: unknown) {
  const code = (cause as { statusCode?: number; status?: number }).statusCode ?? (cause as { status?: number }).status
  if (code === 401) emit('unauthorized')
  error.value = code === 409 ? 'cms.mediaInUse' : code === 422 ? 'cms.invalidImage' : code === 429 ? 'inquiryLive.rateError' : code === 403 ? 'cms.noPermission' : 'inquiryAdmin.requestError'
}

async function load() {
  try { items.value = await $fetch<MediaItem[]>('/api/forge/admin/media') } catch (cause) { fail(cause) }
}
onMounted(load)

async function optimize(source: File): Promise<Blob> {
  const bitmap = await createImageBitmap(source)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.85))
  if (!blob) throw new Error('encode')
  return blob
}

async function upload() {
  if (busy.value || !file.value) return
  busy.value = true; error.value = ''; message.value = ''
  try {
    const blob = await optimize(file.value).catch(() => { throw { statusCode: 422 } })
    if (!['image/webp', 'image/png', 'image/jpeg'].includes(blob.type) || blob.size > maxBytes) throw { statusCode: 422 }
    const started = await $fetch<{ id: string; uploadUrl: string }>('/api/forge/admin/media', {
      method: 'POST', body: { contentType: blob.type, bytes: blob.size, alt: { hu: altHu.value, en: altEn.value }, credit: credit.value },
    })
    const form = new FormData()
    form.append('cacheControl', '31536000')
    form.append('', blob, `image.${blob.type.split('/')[1]}`)
    const response = await fetch(started.uploadUrl, { method: 'PUT', body: form, headers: { 'x-upsert': 'false' }, signal: AbortSignal.timeout(120000) })
    if (!response.ok) throw { statusCode: response.status === 413 ? 422 : 502 }
    const media = await $fetch<MediaItem>(`/api/forge/admin/media/${started.id}/finalize`, { method: 'POST', body: {} })
    items.value = [media, ...items.value]
    file.value = null; altHu.value = ''; altEn.value = ''; credit.value = ''
    message.value = t('cms.uploaded')
    if (props.pick) emit('picked', media)
  } catch (cause) { fail(cause) } finally { busy.value = false }
}

async function remove(media: MediaItem) {
  if (busy.value || !window.confirm(t('cms.deleteImageConfirm'))) return
  busy.value = true; error.value = ''; message.value = ''
  try {
    await $fetch(`/api/forge/admin/media/${media.id}`, { method: 'DELETE' })
    items.value = items.value.filter(item => item.id !== media.id)
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
</script>

<template>
  <section class="space-y-5">
    <form class="border border-[#383D43] bg-[#22252A] p-4 grid md:grid-cols-2 gap-3" @submit.prevent="upload">
      <label class="block text-xs font-mono-tech uppercase md:col-span-2">
        {{ t('cms.imageFile') }}
        <input type="file" accept="image/jpeg,image/png,image/webp" required class="mt-2 block text-sm normal-case" @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null">
      </label>
      <label class="block text-xs font-mono-tech uppercase">{{ t('cms.altHu') }}<input v-model="altHu" required maxlength="300" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm normal-case"></label>
      <label class="block text-xs font-mono-tech uppercase">{{ t('cms.altEn') }}<input v-model="altEn" required maxlength="300" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm normal-case"></label>
      <label class="block text-xs font-mono-tech uppercase md:col-span-2">{{ t('cms.credit') }}<input v-model="credit" required maxlength="200" class="mt-2 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm normal-case"></label>
      <p class="text-xs text-[#A2A8B0] md:col-span-2">{{ t('cms.uploadHint') }}</p>
      <button type="submit" class="forge-btn-primary md:col-span-2 disabled:opacity-50" :disabled="busy"><Upload class="w-4 h-4" aria-hidden="true" />{{ t(busy ? 'inquiryAdmin.loading' : 'cms.upload') }}</button>
    </form>
    <p v-if="error" role="alert" class="p-3 border border-[#FF641E] text-[#FF8A52] text-sm">{{ t(error) }}</p>
    <p v-if="message" role="status" class="p-3 border border-[#74C799] text-[#9CE3B9] text-sm">{{ message }}</p>
    <p v-if="!items.length" class="text-sm text-[#A2A8B0]">{{ t('cms.noImages') }}</p>
    <ul class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <li v-for="media in items" :key="media.id" class="border border-[#383D43] bg-[#22252A]">
        <button v-if="pick" type="button" class="block w-full text-left" @click="emit('picked', media)">
          <img :src="media.url" :alt="media.alt.en" class="w-full aspect-[4/3] object-cover">
        </button>
        <img v-else :src="media.url" :alt="media.alt.en" class="w-full aspect-[4/3] object-cover">
        <div class="p-2 text-xs space-y-1">
          <p class="truncate" :title="media.alt.hu">{{ media.alt.hu }}</p>
          <p class="text-[#A2A8B0] truncate">© {{ media.credit }} · {{ media.width }}×{{ media.height }}</p>
          <button v-if="canDelete && !pick" type="button" class="inline-flex items-center gap-1 text-[#FF8A52]" :disabled="busy" @click="remove(media)"><Trash2 class="w-3.5 h-3.5" aria-hidden="true" />{{ t('cms.delete') }}</button>
        </div>
      </li>
    </ul>
  </section>
</template>
