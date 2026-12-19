<script setup lang="ts">
import { ArrowDown, ArrowUp, ImageIcon, Plus, Trash2 } from '@lucide/vue'
import type { MediaItem } from '~/types/cms'
import { emptyItem, emptyValue, galleryImageFields, type ContentField } from '~/utils/contentFields'

defineOptions({ name: 'AdminContentFields' })
const props = defineProps<{ fields: ContentField[]; path?: string }>()
const item = defineModel<Record<string, unknown>>('item', { required: true })
const { t, te } = useI18n()

/** Provided by the editor: options for reference fields and the media picker. */
const refOptions = inject<Ref<Record<string, { id: string; label: string }[]>>>('contentRefOptions', ref({}))
const pickImage = inject<() => Promise<MediaItem | null>>('contentPickImage', async () => null)

function label(key: string) {
  return te(`cms.fields.${key}`) ? t(`cms.fields.${key}`) : key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())
}
const fieldId = (key: string) => `cf-${(props.path ?? 'root').replace(/[^\w-]/g, '-')}-${key}`
const optional = (field: ContentField) => 'optional' in field && !!field.optional

type Localized = { hu: string; en: string }
type LocalizedList = { hu: string[]; en: string[] }
const loc = (key: string) => item.value[key] as Localized
const locList = (key: string) => item.value[key] as LocalizedList
const listItems = (key: string) => item.value[key] as Record<string, unknown>[]
const group = (key: string) => item.value[key] as Record<string, unknown>
const refs = (key: string) => item.value[key] as string[]

function listText(key: string, lang: 'hu' | 'en') { return locList(key)[lang].join('\n') }
function setListText(key: string, lang: 'hu' | 'en', text: string) {
  locList(key)[lang] = text.split('\n').map(line => line.trim()).filter(Boolean)
}
function toggleRef(key: string, id: string, on: boolean) {
  const list = refs(key)
  item.value[key] = on ? [...list, id] : list.filter(value => value !== id)
}
function toggleOptional(field: ContentField, on: boolean) {
  if (on) item.value[field.key] = field.kind === 'image' || field.kind === 'text' ? '' : emptyValue(field)
  else item.value = Object.fromEntries(Object.entries(item.value).filter(([key]) => key !== field.key))
}
function addEntry(field: Extract<ContentField, { kind: 'list' }>) {
  const entry = emptyItem(field.fields)
  if ('id' in entry) entry.id = `${field.idPrefix ?? 'item'}-${Math.random().toString(36).slice(2, 8)}`
  listItems(field.key).push(entry)
}
function move(key: string, index: number, delta: number) {
  const list = listItems(key)
  const [entry] = list.splice(index, 1)
  list.splice(index + delta, 0, entry!)
}
async function chooseImage(key: string) {
  const media = await pickImage()
  if (media) item.value[key] = media.url
}
/** Picking a library image for an image block also copies its size and alternative text. */
async function chooseGalleryImage(key: string) {
  const media = await pickImage()
  if (!media) return
  const image = group(key)
  Object.assign(image, { src: media.url, width: media.width, height: media.height, alt: { ...media.alt } })
}
const entryTitle = (entry: Record<string, unknown>, index: number) => {
  const title = (entry.title ?? entry.heading ?? entry.question ?? entry.label) as Localized | undefined
  return `${index + 1}. ${title?.en || title?.hu || String(entry.id ?? entry.step ?? '')}`
}
</script>

<template>
  <div class="space-y-4">
    <div v-for="field in fields" :key="field.key" class="space-y-1.5">
      <div class="flex items-center gap-3">
        <label :for="fieldId(field.key)" class="text-xs font-mono-tech uppercase text-[#A2A8B0]">{{ label(field.key) }}</label>
        <label v-if="optional(field)" class="flex items-center gap-1 text-xs text-[#A2A8B0]">
          <input type="checkbox" :checked="field.key in item" @change="toggleOptional(field, ($event.target as HTMLInputElement).checked)">
          {{ t('cms.include') }}
        </label>
      </div>
      <template v-if="!optional(field) || field.key in item">
        <input
          v-if="field.kind === 'text' || field.kind === 'email' || field.kind === 'date'"
          :id="fieldId(field.key)" v-model="item[field.key]" :type="field.kind === 'email' ? 'email' : field.kind === 'date' ? 'date' : 'text'"
          class="w-full bg-[#17191C] border border-[#383D43] p-2 text-sm"
        >
        <textarea v-else-if="field.kind === 'textarea'" :id="fieldId(field.key)" v-model="item[field.key] as string" rows="4" class="w-full bg-[#17191C] border border-[#383D43] p-2 text-sm" />
        <input v-else-if="field.kind === 'number'" :id="fieldId(field.key)" v-model.number="item[field.key]" type="number" step="any" class="w-full sm:w-48 bg-[#17191C] border border-[#383D43] p-2 text-sm">
        <input v-else-if="field.kind === 'boolean'" :id="fieldId(field.key)" v-model="item[field.key]" type="checkbox" class="w-4 h-4">
        <select v-else-if="field.kind === 'select'" :id="fieldId(field.key)" v-model="item[field.key]" class="bg-[#17191C] border border-[#383D43] p-2 text-sm">
          <option v-for="option in field.options" :key="option" :value="option">{{ option }}</option>
        </select>
        <div v-else-if="field.kind === 'localized' || field.kind === 'localizedArea'" class="grid md:grid-cols-2 gap-2">
          <label v-for="lang in (['hu', 'en'] as const)" :key="lang" class="block text-xs text-[#A2A8B0]">
            {{ lang.toUpperCase() }}
            <textarea v-if="field.kind === 'localizedArea'" :id="lang === 'hu' ? fieldId(field.key) : undefined" v-model="loc(field.key)[lang]" rows="4" class="mt-1 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm text-[#F5F5F2]" />
            <input v-else :id="lang === 'hu' ? fieldId(field.key) : undefined" v-model="loc(field.key)[lang]" type="text" class="mt-1 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm text-[#F5F5F2]">
          </label>
        </div>
        <div v-else-if="field.kind === 'localizedList'" class="grid md:grid-cols-2 gap-2">
          <label v-for="lang in (['hu', 'en'] as const)" :key="lang" class="block text-xs text-[#A2A8B0]">
            {{ lang.toUpperCase() }} · {{ t('cms.onePerLine') }}
            <textarea :id="lang === 'hu' ? fieldId(field.key) : undefined" :value="listText(field.key, lang)" rows="4" class="mt-1 w-full bg-[#17191C] border border-[#383D43] p-2 text-sm text-[#F5F5F2]" @change="setListText(field.key, lang, ($event.target as HTMLTextAreaElement).value)" />
          </label>
        </div>
        <div v-else-if="field.kind === 'image'" class="flex flex-wrap items-center gap-2">
          <img v-if="item[field.key]" :src="String(item[field.key])" alt="" class="w-20 h-14 object-cover border border-[#383D43]">
          <input :id="fieldId(field.key)" v-model="item[field.key]" type="text" class="flex-1 min-w-48 bg-[#17191C] border border-[#383D43] p-2 text-sm">
          <button type="button" class="forge-btn-secondary-dark !py-2 !px-3" @click="chooseImage(field.key)"><ImageIcon class="w-4 h-4" aria-hidden="true" />{{ t('cms.chooseImage') }}</button>
        </div>
        <div v-else-if="field.kind === 'galleryImage'" class="border border-[#383D43] p-3 space-y-3">
          <div class="flex flex-wrap items-center gap-3">
            <img v-if="group(field.key).src" :src="String(group(field.key).src)" alt="" class="w-28 h-20 object-cover border border-[#383D43]">
            <button type="button" class="forge-btn-secondary-dark !py-2 !px-3" @click="chooseGalleryImage(field.key)"><ImageIcon class="w-4 h-4" aria-hidden="true" />{{ t('cms.chooseImage') }}</button>
          </div>
          <AdminContentFields v-model:item="item[field.key] as Record<string, unknown>" :fields="galleryImageFields" :path="`${path ?? ''}-${field.key}`" />
        </div>
        <fieldset v-else-if="field.kind === 'refs'" :id="fieldId(field.key)" class="flex flex-wrap gap-x-4 gap-y-1 border border-[#383D43] p-2 max-h-40 overflow-y-auto">
          <legend class="sr-only">{{ label(field.key) }}</legend>
          <label v-for="option in refOptions[field.collection] ?? []" :key="option.id" class="flex items-center gap-1.5 text-sm">
            <input type="checkbox" :checked="refs(field.key).includes(option.id)" @change="toggleRef(field.key, option.id, ($event.target as HTMLInputElement).checked)">
            {{ option.label }}
          </label>
          <span v-for="missing in refs(field.key).filter(id => !(refOptions[field.collection] ?? []).some(o => o.id === id))" :key="missing" class="text-sm text-[#FF8A52]">
            {{ t('cms.missingRef', { id: missing }) }}
            <button type="button" class="underline" @click="toggleRef(field.key, missing, false)">{{ t('cms.remove') }}</button>
          </span>
        </fieldset>
        <div v-else-if="field.kind === 'group'" class="border-l-2 border-[#383D43] pl-4">
          <AdminContentFields v-model:item="item[field.key] as Record<string, unknown>" :fields="field.fields" :path="`${path ?? ''}-${field.key}`" />
        </div>
        <div v-else-if="field.kind === 'list'" class="space-y-2">
          <details v-for="(entry, index) in listItems(field.key)" :key="String(entry.id ?? index)" class="border border-[#383D43] bg-[#17191C]">
            <summary class="cursor-pointer p-2 text-sm flex items-center justify-between gap-2">
              <span>{{ entryTitle(entry, index) }}</span>
              <span class="flex gap-1">
                <button type="button" :disabled="index === 0" class="p-1 disabled:opacity-30" :aria-label="t('cms.moveUp')" @click.prevent="move(field.key, index, -1)"><ArrowUp class="w-4 h-4" aria-hidden="true" /></button>
                <button type="button" :disabled="index === listItems(field.key).length - 1" class="p-1 disabled:opacity-30" :aria-label="t('cms.moveDown')" @click.prevent="move(field.key, index, 1)"><ArrowDown class="w-4 h-4" aria-hidden="true" /></button>
                <button type="button" class="p-1 text-[#FF8A52]" :aria-label="t('cms.remove')" @click.prevent="listItems(field.key).splice(index, 1)"><Trash2 class="w-4 h-4" aria-hidden="true" /></button>
              </span>
            </summary>
            <div class="p-3 border-t border-[#383D43]">
              <AdminContentFields v-model:item="listItems(field.key)[index]!" :fields="field.fields" :path="`${path ?? ''}-${field.key}-${index}`" />
            </div>
          </details>
          <button type="button" class="forge-btn-secondary-dark !py-1.5 !px-3 text-xs" @click="addEntry(field)"><Plus class="w-4 h-4" aria-hidden="true" />{{ t('cms.addEntry') }}</button>
        </div>
      </template>
    </div>
  </div>
</template>
