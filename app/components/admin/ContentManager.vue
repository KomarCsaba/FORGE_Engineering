<script setup lang="ts">
import { ArrowLeft, Eye, History, Plus, RefreshCw } from '@lucide/vue'
import { ENGINEERING_COMPETENCIES } from '~/content/engineering/competencies'
import { contentCollections, contentDetailBase, type ContentCollection, type ContentListEntry, type ContentRecord, type ContentRevision, type MediaItem } from '~/types/cms'
import { contentFields, newContentItem } from '~/utils/contentFields'
import { itemIdPattern } from '~/utils/contentSchema'

defineProps<{ canPublish: boolean; isAdmin: boolean }>()
const emit = defineEmits<{ unauthorized: [] }>()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const view = ref<'content' | 'media'>('content')
const collection = ref<ContentCollection>('projects')
const entries = ref<ContentListEntry[]>([])
const record = ref<ContentRecord<Record<string, unknown>> | null>(null)
const draft = ref<Record<string, unknown> | null>(null)
const position = ref(0)
const saved = ref('')
const creating = ref(false)
const newId = ref('')
const revisions = ref<ContentRevision[]>([])
const issues = ref<string[]>([])
const busy = ref(false)
const error = ref('')
const message = ref('')
const dirty = computed(() => !!draft.value && JSON.stringify([draft.value, position.value]) !== saved.value)

// Reference choices for the editor and the media picker, shared with the nested field forms.
const refOptions = ref<Record<string, { id: string; label: string }[]>>({})
provide('contentRefOptions', refOptions)
const picker = ref<((media: MediaItem | null) => void) | null>(null)
provide('contentPickImage', () => new Promise<MediaItem | null>((resolve) => { picker.value = resolve }))
function picked(media: MediaItem | null) { picker.value?.(media); picker.value = null }

function fail(cause: unknown) {
  const err = cause as { statusCode?: number; status?: number; data?: { data?: { issues?: string[] } } }
  const code = err.statusCode ?? err.status
  if (code === 401) emit('unauthorized')
  issues.value = err.data?.data?.issues ?? []
  error.value = code === 409 ? 'cms.conflict' : code === 422 ? 'cms.invalid' : code === 403 ? 'cms.noPermission' : code === 429 ? 'inquiryLive.rateError' : code === 503 ? 'cms.disabled' : 'inquiryAdmin.requestError'
}
function clearNotes() { error.value = ''; message.value = ''; issues.value = [] }

async function loadList() {
  clearNotes()
  try { entries.value = await $fetch<ContentListEntry[]>('/api/forge/admin/content', { query: { collection: collection.value } }) } catch (cause) { fail(cause) }
}
async function loadRefOptions() {
  const lists = await Promise.all((['services', 'projects', 'articles'] as const).map(name =>
    $fetch<ContentListEntry[]>('/api/forge/admin/content', { query: { collection: name } }).catch(() => [] as ContentListEntry[])))
  refOptions.value = {
    services: lists[0]!.map(e => ({ id: e.id, label: e.title })),
    projects: lists[1]!.map(e => ({ id: e.id, label: e.title })),
    articles: lists[2]!.map(e => ({ id: e.id, label: e.title })),
    competencies: ENGINEERING_COMPETENCIES.map(c => ({ id: c.id, label: locale.value === 'hu' ? c.title.hu : c.title.en })),
  }
}
function confirmLeave() { return !dirty.value || window.confirm(t('cms.discardConfirm')) }
async function selectCollection(name: ContentCollection) {
  if (!confirmLeave()) return
  collection.value = name; record.value = null; draft.value = null; creating.value = false
  await loadList()
}
function setDraft(data: Record<string, unknown>, pos: number) {
  draft.value = structuredClone(data); position.value = pos
  saved.value = JSON.stringify([draft.value, position.value])
}
async function open(id: string) {
  if (!confirmLeave()) return
  clearNotes(); busy.value = true
  try {
    record.value = await $fetch<ContentRecord<Record<string, unknown>>>(`/api/forge/admin/content/${collection.value}/${id}`)
    setDraft(record.value.draft, record.value.position)
    creating.value = false
    void loadRevisions()
    void loadRefOptions()
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
async function loadRevisions() {
  if (!draft.value) return
  revisions.value = await $fetch<ContentRevision[]>(`/api/forge/admin/content/${collection.value}/${draft.value.id}/revisions`).catch(() => [])
}
function startNew() {
  if (!confirmLeave()) return
  clearNotes()
  const id = collection.value === 'settings' ? 'site' : newId.value.trim()
  if (!itemIdPattern.test(id) || entries.value.some(e => e.id === id)) { error.value = 'cms.invalidId'; return }
  record.value = null; creating.value = true
  setDraft(newContentItem(collection.value, id), (entries.value.at(-1)?.position ?? 0) + 10)
  saved.value = ''
  revisions.value = []
  void loadRefOptions()
}
function close() {
  if (!confirmLeave()) return
  record.value = null; draft.value = null; creating.value = false; clearNotes()
}

async function save() {
  if (busy.value || !draft.value) return
  clearNotes(); busy.value = true
  try {
    await $fetch(`/api/forge/admin/content/${collection.value}/${draft.value.id}`, {
      method: 'PUT', body: { data: draft.value, position: position.value, expectedVersion: record.value?.version ?? null },
    })
    const id = String(draft.value.id)
    saved.value = JSON.stringify([draft.value, position.value])
    await loadList()
    await open(id)
    message.value = t('cms.saved')
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
async function act(kind: 'publish' | 'unpublish') {
  if (busy.value || !record.value || dirty.value) return
  if (!window.confirm(t(kind === 'publish' ? 'cms.publishConfirm' : 'cms.unpublishConfirm'))) return
  clearNotes(); busy.value = true
  try {
    await $fetch(`/api/forge/admin/content/${collection.value}/${record.value.id}/${kind}`, { method: 'POST', body: kind === 'publish' ? { expectedVersion: record.value.version } : {} })
    const id = record.value.id
    await loadList(); await open(id)
    message.value = t(kind === 'publish' ? 'cms.published' : 'cms.unpublishedDone')
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
async function remove() {
  if (busy.value || !record.value || !window.confirm(t('cms.deleteConfirm'))) return
  clearNotes(); busy.value = true
  try {
    await $fetch(`/api/forge/admin/content/${collection.value}/${record.value.id}`, { method: 'DELETE', query: { version: record.value.version } })
    record.value = null; draft.value = null
    await loadList()
    message.value = t('cms.deleted')
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
async function restore(revision: ContentRevision) {
  if (busy.value || dirty.value || !draft.value || !window.confirm(t('cms.restoreConfirm', { version: revision.version }))) return
  clearNotes(); busy.value = true
  try {
    const id = String(draft.value.id)
    await $fetch('/api/forge/admin/content/restore', { method: 'POST', body: { revisionId: revision.id, expectedVersion: record.value?.version ?? null } })
    await loadList(); await open(id)
    message.value = t('cms.restored')
  } catch (cause) { fail(cause) } finally { busy.value = false }
}
async function importBuiltIn() {
  if (busy.value || !window.confirm(t('cms.importConfirm'))) return
  clearNotes(); busy.value = true
  try {
    const result = await $fetch<{ imported: number }>('/api/forge/admin/content/import', { method: 'POST', body: {} })
    message.value = t('cms.importedCount', { count: result.imported })
    await loadList()
  } catch (cause) { fail(cause) } finally { busy.value = false }
}

const statusOf = (entry: { version: number; publishedVersion: number | null }) =>
  entry.publishedVersion === null ? 'notPublished' : entry.publishedVersion === entry.version ? 'published' : 'changed'
/** Opens the real page with the drafts shown (staff only); pages without their own address open their list page. */
const previewUrl = computed(() => {
  if (!draft.value) return ''
  const base = contentDetailBase[collection.value]
  const pages: Partial<Record<ContentCollection, string>> = { team: '/team', careers: '/careers', industries: '/', settings: '/contact' }
  const path = base && draft.value.slug ? `${base}${draft.value.slug}` : pages[collection.value] ?? '/'
  return `${localePath(path)}?preview=1`
})
const fields = computed(() => contentFields[collection.value])
const formatTime = (value: string) => new Date(value).toLocaleString(locale.value === 'hu' ? 'hu-HU' : 'en-GB')

onMounted(loadList)
onBeforeRouteLeave(() => confirmLeave())
</script>

<template>
  <section class="space-y-5">
    <nav :aria-label="t('cms.tab')" class="flex flex-wrap gap-2">
      <button type="button" :aria-pressed="view === 'content'" class="px-3 py-1.5 border text-xs font-mono-tech uppercase" :class="view === 'content' ? 'border-[#FF641E] text-[#FF8A52]' : 'border-[#383D43]'" @click="view = 'content'">{{ t('cms.content') }}</button>
      <button type="button" :aria-pressed="view === 'media'" class="px-3 py-1.5 border text-xs font-mono-tech uppercase" :class="view === 'media' ? 'border-[#FF641E] text-[#FF8A52]' : 'border-[#383D43]'" @click="view = 'media'">{{ t('cms.media') }}</button>
    </nav>

    <AdminMediaLibrary v-if="view === 'media'" :can-delete="canPublish" @unauthorized="emit('unauthorized')" />

    <template v-else>
      <div class="flex flex-wrap gap-2">
        <button v-for="name in contentCollections" :key="name" type="button" :aria-pressed="collection === name" :disabled="busy" class="px-3 py-1.5 border text-xs font-mono-tech uppercase" :class="collection === name ? 'bg-[#FF641E] border-[#FF641E] text-[#17191C]' : 'border-[#383D43]'" @click="selectCollection(name)">{{ t(`cms.collections.${name}`) }}</button>
      </div>
      <p v-if="error" role="alert" class="p-3 border border-[#FF641E] text-[#FF8A52] text-sm">
        {{ t(error) }}
        <ul v-if="issues.length" class="mt-2 list-disc pl-5 space-y-0.5 font-mono-tech text-xs">
          <li v-for="issue in issues" :key="issue">{{ issue }}</li>
        </ul>
      </p>
      <p v-if="message" role="status" class="p-3 border border-[#74C799] text-[#9CE3B9] text-sm">{{ message }}</p>

      <div v-if="!draft" class="space-y-4">
        <div class="flex flex-wrap items-end gap-3">
          <label v-if="collection !== 'settings'" class="block text-xs font-mono-tech uppercase">
            {{ t('cms.newId') }}
            <input v-model="newId" maxlength="80" :placeholder="t('cms.newIdHint')" class="mt-2 block w-64 bg-[#17191C] border border-[#383D43] p-2 text-sm normal-case">
          </label>
          <button v-if="collection !== 'settings' || !entries.length" type="button" class="forge-btn-secondary-dark !py-2 !px-3" :disabled="busy" @click="startNew"><Plus class="w-4 h-4" aria-hidden="true" />{{ t('cms.new') }}</button>
          <button type="button" class="forge-btn-secondary-dark !py-2 !px-3" :disabled="busy" @click="loadList"><RefreshCw class="w-4 h-4" aria-hidden="true" />{{ t('inquiryAdmin.refresh') }}</button>
          <button v-if="isAdmin && !entries.length" type="button" class="forge-btn-secondary-dark !py-2 !px-3" :disabled="busy" @click="importBuiltIn">{{ t('cms.import') }}</button>
        </div>
        <p v-if="!entries.length" class="text-sm text-[#A2A8B0]">{{ t('cms.empty') }}</p>
        <table v-else class="w-full text-sm border border-[#383D43]">
          <thead class="bg-[#22252A] text-left text-xs font-mono-tech uppercase text-[#A2A8B0]">
            <tr><th class="p-2">{{ t('cms.fields.title') }}</th><th class="p-2">{{ t('cms.fields.slug') }}</th><th class="p-2">{{ t('cms.status') }}</th><th class="p-2">{{ t('cms.updated') }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="entry in entries" :key="entry.id" class="border-t border-[#383D43] hover:bg-[#22252A] cursor-pointer" @click="open(entry.id)">
              <td class="p-2"><button type="button" class="text-left underline-offset-2 hover:underline" @click.stop="open(entry.id)">{{ entry.title }}</button><span class="block text-xs text-[#A2A8B0] font-mono-tech">{{ entry.id }}</span></td>
              <td class="p-2 font-mono-tech text-xs">{{ entry.slug ?? '—' }}</td>
              <td class="p-2"><span class="px-2 py-0.5 border text-xs" :class="{ 'border-[#74C799] text-[#9CE3B9]': statusOf(entry) === 'published', 'border-[#FFB347] text-[#FFB347]': statusOf(entry) === 'changed', 'border-[#383D43] text-[#A2A8B0]': statusOf(entry) === 'notPublished' }">{{ t(`cms.statuses.${statusOf(entry)}`) }}</span></td>
              <td class="p-2 text-xs text-[#A2A8B0]">{{ formatTime(entry.updatedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="grid xl:grid-cols-12 gap-6 items-start">
        <form class="xl:col-span-8 border border-[#383D43] bg-[#22252A] p-4 sm:p-5 space-y-5" @submit.prevent="save">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#383D43] pb-4">
            <button type="button" class="inline-flex items-center gap-2 text-sm" @click="close"><ArrowLeft class="w-4 h-4" aria-hidden="true" />{{ t('cms.back') }}</button>
            <p class="font-mono-tech text-xs text-[#A2A8B0]">
              {{ draft.id }} · {{ creating ? t('cms.statuses.new') : t(`cms.statuses.${statusOf(record!)}`) }}<span v-if="dirty"> · {{ t('cms.unsaved') }}</span>
            </p>
          </div>
          <label v-if="collection !== 'settings'" class="block text-xs font-mono-tech uppercase text-[#A2A8B0]">
            {{ t('cms.position') }}
            <input v-model.number="position" type="number" min="0" max="100000" class="mt-1 block w-32 bg-[#17191C] border border-[#383D43] p-2 text-sm text-[#F5F5F2]">
          </label>
          <AdminContentFields v-model:item="draft" :fields="fields" />
          <div class="sticky bottom-0 bg-[#22252A] border-t border-[#383D43] pt-4 flex flex-wrap gap-2">
            <button type="submit" class="forge-btn-primary !py-2 disabled:opacity-50" :disabled="busy || (!dirty && !creating)">{{ t('cms.saveDraft') }}</button>
            <button v-if="canPublish && record" type="button" class="forge-btn-secondary-dark !py-2 disabled:opacity-50" :disabled="busy || dirty || record.publishedVersion === record.version" :title="dirty ? t('cms.saveFirst') : ''" @click="act('publish')">{{ t('cms.publish') }}</button>
            <button v-if="canPublish && record && record.publishedVersion !== null && collection !== 'settings'" type="button" class="forge-btn-secondary-dark !py-2 disabled:opacity-50" :disabled="busy || dirty" @click="act('unpublish')">{{ t('cms.unpublish') }}</button>
            <a v-if="record" :href="previewUrl" target="_blank" rel="noopener" class="forge-btn-secondary-dark !py-2"><Eye class="w-4 h-4" aria-hidden="true" />{{ t('cms.preview') }}</a>
            <button v-if="canPublish && record && record.publishedVersion === null && collection !== 'settings'" type="button" class="ml-auto text-sm text-[#FF8A52] underline disabled:opacity-50" :disabled="busy" @click="remove">{{ t('cms.delete') }}</button>
          </div>
          <p v-if="!canPublish" class="text-xs text-[#A2A8B0]">{{ t('cms.editorNote') }}</p>
        </form>

        <aside class="xl:col-span-4 border border-[#383D43] bg-[#22252A] p-4 space-y-3">
          <h2 class="flex items-center gap-2 font-mono-tech text-xs uppercase"><History class="w-4 h-4" aria-hidden="true" />{{ t('cms.history') }}</h2>
          <p v-if="!revisions.length" class="text-sm text-[#A2A8B0]">{{ t('cms.noHistory') }}</p>
          <ol class="space-y-2 max-h-[60vh] overflow-y-auto">
            <li v-for="revision in revisions" :key="revision.id" class="text-sm border-b border-[#383D43] pb-2">
              <p><span class="font-mono-tech text-xs">v{{ revision.version }}</span> · {{ t(`cms.actions.${revision.action}`) }}</p>
              <p class="text-xs text-[#A2A8B0]">{{ formatTime(revision.createdAt) }}</p>
              <button v-if="revision.action !== 'unpublished'" type="button" class="text-xs text-[#FF8A52] underline disabled:opacity-50" :disabled="busy || dirty" @click="restore(revision)">{{ t('cms.restore') }}</button>
            </li>
          </ol>
        </aside>
      </div>
    </template>

    <div v-if="picker" class="fixed inset-0 z-50 bg-black/70 overflow-y-auto p-4 sm:p-8" role="dialog" aria-modal="true" :aria-label="t('cms.chooseImage')" @keydown.esc="picked(null)">
      <div class="max-w-5xl mx-auto bg-[#17191C] border border-[#383D43] p-4 sm:p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-2xl uppercase">{{ t('cms.chooseImage') }}</h2>
          <button type="button" class="forge-btn-secondary-dark !py-1.5 !px-3" @click="picked(null)">{{ t('cms.cancel') }}</button>
        </div>
        <AdminMediaLibrary pick :can-delete="false" @picked="picked" @unauthorized="emit('unauthorized')" />
      </div>
    </div>
  </section>
</template>
