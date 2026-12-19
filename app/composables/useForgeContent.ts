import type { ComputedRef } from 'vue'
import type { ContentBundle, ContentCollection, SiteSettings } from '~/types/cms'

type Loaded<C extends readonly ContentCollection[]> = { [K in C[number]]: ComputedRef<ContentBundle[K]> }

/** Drafts loaded for a staff preview (?preview=1), shared by every component on the page. */
export const usePreviewContent = () => useState<Partial<ContentBundle>>('forge-preview-content', () => ({}))
export const usePreviewActive = () => useState<'off' | 'loading' | 'on' | 'denied'>('forge-preview-state', () => 'off')

const requested = new Set<string>()
/** Loads drafts in the staff member's browser; the server never renders them. */
async function loadDrafts(collections: readonly ContentCollection[]) {
  const preview = usePreviewContent()
  const state = usePreviewActive()
  const missing = collections.filter(collection => !preview.value[collection] && !requested.has(collection))
  if (!missing.length || state.value === 'denied') return
  missing.forEach(collection => requested.add(collection))
  if (state.value !== 'on') state.value = 'loading'
  try {
    const drafts = await Promise.all(missing.map(collection => $fetch<unknown[]>(`/api/forge/admin/content/preview/${collection}` as string)))
    missing.forEach((collection, index) => { (preview.value as Record<string, unknown>)[collection] = drafts[index] })
    state.value = 'on'
  } catch {
    missing.forEach(collection => requested.delete(collection))
    state.value = 'denied'
  }
}

/**
 * Site content for a page: only the collections it needs, published copies only. Pages are
 * rendered with published content; a signed-in staff member opening a page with ?preview=1
 * sees the current drafts instead, loaded in their own browser after the page appears.
 */
export async function useForgeContent<const C extends readonly ContentCollection[]>(...collections: C): Promise<Loaded<C>> {
  const route = useRoute()
  const preview = usePreviewContent()
  const loads = collections.map(collection => useAsyncData(`forge-content:${collection}`,
    () => $fetch<unknown[]>(`/api/forge/content/${collection}` as string), { default: () => [] as unknown[] }))
  await Promise.all(loads)
  const failed = loads.find(load => load.error.value)
  if (failed) throw createError({ statusCode: 503, statusMessage: 'Content temporarily unavailable', fatal: true })

  if (import.meta.client && route.query.preview === '1') onMounted(() => loadDrafts(collections))

  const out = {} as Record<string, ComputedRef<unknown>>
  collections.forEach((collection, index) => {
    out[collection] = computed(() => preview.value[collection] ?? loads[index]!.data.value ?? [])
  })
  return out as Loaded<C>
}

/**
 * For components (header, footer, dashboard): the same published data without suspending the
 * component. Server rendering still waits for it; the browser reuses the page's copy.
 */
export function useContentCollection<C extends ContentCollection>(collection: C): ComputedRef<ContentBundle[C]> {
  const preview = usePreviewContent()
  const route = useRoute()
  if (import.meta.client && route.query.preview === '1') onMounted(() => loadDrafts([collection]))
  const { data } = useAsyncData(`forge-content:${collection}`, () => $fetch<unknown[]>(`/api/forge/content/${collection}` as string), { default: () => [] as unknown[] })
  return computed(() => (preview.value[collection] ?? data.value ?? []) as ContentBundle[C])
}

const emptyContact: SiteSettings['contact'] = { email: '', phone: '', city: { hu: '', en: '' }, address: { hu: '', en: '' }, hours: { hu: '', en: '' }, coordinates: '' }

/** Business and contact details (one record). */
export function useSiteContact(): ComputedRef<SiteSettings['contact']> {
  const settings = useContentCollection('settings')
  return computed(() => settings.value[0]?.contact ?? emptyContact)
}
