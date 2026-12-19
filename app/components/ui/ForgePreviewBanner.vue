<script setup lang="ts">
/** Shown only to staff previewing drafts (?preview=1); visitors never see it. */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const state = usePreviewActive()
const exitUrl = computed(() => {
  const query = { ...route.query }
  delete query.preview
  return { path: route.path, query }
})
function exit() {
  // Full reload so the published content replaces the drafts held in this page.
  window.location.assign(router.resolve(exitUrl.value).href)
}
</script>

<template>
  <div v-if="state !== 'off'" role="status" class="sticky top-0 z-[60] px-4 py-2 text-sm flex flex-wrap items-center justify-center gap-3" :class="state === 'denied' ? 'bg-[#FF641E] text-[#17191C]' : 'bg-[#FFB347] text-[#17191C]'">
    <span>{{ t(state === 'denied' ? 'cms.previewFailed' : 'cms.previewBanner') }}</span>
    <button type="button" class="underline font-semibold" @click="exit">{{ t('cms.previewExit') }}</button>
  </div>
</template>
