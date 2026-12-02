<script setup lang="ts">
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-vue-next'
import type { GalleryImage, GalleryImageCategory, LocaleCode } from '~/types/domain'
import { getLocalizedText } from '~/utils/formatting'

/**
 * Újrafelhasználható projektgaléria-komponens kategória-szűréssel,
 * teljes képernyős lightbox nézettel, billentyűzet- és érintésvezérléssel.
 */
interface Props {
  images: GalleryImage[]
}

const props = defineProps<Props>()

const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

const selectedCategory = ref<GalleryImageCategory | 'all'>('all')
const activeIndex = ref<number>(0)
const isLightboxOpen = ref<boolean>(false)
const lightboxCloseRef = ref<HTMLButtonElement | null>(null)
const triggerButtonRef = ref<HTMLButtonElement | null>(null)
const touchStartX = ref<number | null>(null)

const availableCategories = computed<GalleryImageCategory[]>(() => {
  const seen = new Set<GalleryImageCategory>()
  for (const img of props.images) {
    seen.add(img.category)
  }
  return Array.from(seen)
})

const filteredImages = computed(() => {
  if (selectedCategory.value === 'all') {
    return props.images
  }
  return props.images.filter((img) => img.category === selectedCategory.value)
})

const activeImage = computed(() => filteredImages.value[activeIndex.value] ?? filteredImages.value[0])

watch(filteredImages, () => {
  activeIndex.value = 0
})

function nextImage() {
  if (filteredImages.value.length <= 1) return
  activeIndex.value = (activeIndex.value + 1) % filteredImages.value.length
}

function prevImage() {
  if (filteredImages.value.length <= 1) return
  activeIndex.value = (activeIndex.value - 1 + filteredImages.value.length) % filteredImages.value.length
}

function openLightbox(index?: number) {
  if (typeof index === 'number') {
    activeIndex.value = index
  }
  isLightboxOpen.value = true
  nextTick(() => {
    lightboxCloseRef.value?.focus()
  })
}

function closeLightbox() {
  isLightboxOpen.value = false
  nextTick(() => {
    triggerButtonRef.value?.focus()
  })
}

function onTouchStart(event: TouchEvent) {
  touchStartX.value = event.changedTouches[0]?.clientX ?? null
}

function onTouchEnd(event: TouchEvent) {
  if (touchStartX.value === null) return
  const endX = event.changedTouches[0]?.clientX
  if (typeof endX !== 'number') return
  const delta = endX - touchStartX.value
  if (Math.abs(delta) > 40) {
    if (delta < 0) nextImage()
    else prevImage()
  }
  touchStartX.value = null
}

function onKeydown(event: KeyboardEvent) {
  if (!isLightboxOpen.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeLightbox()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    nextImage()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prevImage()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="space-y-4">
    <!-- Kategória szűrő fülek (csak ha 1-nél több kategória létezik) -->
    <div v-if="availableCategories.length > 1" class="flex flex-wrap gap-2">
      <button
        type="button"
        class="px-3 py-1.5 border font-mono-tech text-xs uppercase tracking-wider transition-colors"
        :class="
          selectedCategory === 'all'
            ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C] font-semibold'
            : 'border-[#383D43] bg-[#22252A] text-[#D4D5D0] hover:border-[#F5F5F2]'
        "
        @click="selectedCategory = 'all'"
      >
        {{ t('gallery.allCategories') }} ({{ images.length }})
      </button>
      <button
        v-for="cat in availableCategories"
        :key="cat"
        type="button"
        class="px-3 py-1.5 border font-mono-tech text-xs uppercase tracking-wider transition-colors"
        :class="
          selectedCategory === cat
            ? 'border-[#FF641E] bg-[#FF641E] text-[#17191C] font-semibold'
            : 'border-[#383D43] bg-[#22252A] text-[#D4D5D0] hover:border-[#F5F5F2]'
        "
        @click="selectedCategory = cat"
      >
        {{ t(`gallery.categories.${cat}`) }}
      </button>
    </div>

    <!-- Fő képmegjelenítő -->
    <div
      v-if="activeImage"
      class="border border-[#383D43] bg-[#22252A]"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div class="relative aspect-[16/10] bg-[#17191C] overflow-hidden">
        <img
          :src="activeImage.src"
          :alt="getLocalizedText(activeImage.alt, currentLocale)"
          :width="activeImage.width"
          :height="activeImage.height"
          class="w-full h-full object-cover"
          loading="lazy"
        >

        <div class="absolute top-3 left-3 px-2.5 py-1 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-[11px] uppercase text-[#F5F5F2]">
          {{ activeIndex + 1 }} / {{ filteredImages.length }}
        </div>

        <button
          ref="triggerButtonRef"
          type="button"
          class="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#17191C]/90 border border-[#383D43] font-mono-tech text-xs uppercase text-[#F5F5F2] hover:border-[#FF641E] hover:text-[#FF641E]"
          :aria-label="t('gallery.openLightbox')"
          @click="openLightbox(activeIndex)"
        >
          <Maximize2 class="w-3.5 h-3.5" aria-hidden="true" />
          <span class="hidden sm:inline">LIGHTBOX</span>
        </button>

        <div
          v-if="filteredImages.length > 1"
          class="absolute inset-y-0 left-0 right-0 pointer-events-none flex items-center justify-between px-3"
        >
          <button
            type="button"
            class="pointer-events-auto w-10 h-10 flex items-center justify-center bg-[#17191C]/85 border border-[#383D43] text-[#F5F5F2] hover:border-[#FF641E]"
            :aria-label="t('gallery.prevImage')"
            @click="prevImage"
          >
            <ChevronLeft class="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="pointer-events-auto w-10 h-10 flex items-center justify-center bg-[#17191C]/85 border border-[#383D43] text-[#F5F5F2] hover:border-[#FF641E]"
            :aria-label="t('gallery.nextImage')"
            @click="nextImage"
          >
            <ChevronRight class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="px-4 py-3 border-t border-[#383D43] flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm text-[#D4D5D0]">
          {{ getLocalizedText(activeImage.caption, currentLocale) }}
        </p>
        <span class="font-mono-tech text-[11px] uppercase text-[#A2A8B0]">
          {{ t(`gallery.categories.${activeImage.category}`) }}
        </span>
      </div>
    </div>

    <!-- Bélyegképsor -->
    <div v-if="filteredImages.length > 1" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <button
        v-for="(img, index) in filteredImages"
        :key="img.id"
        type="button"
        class="group text-left border transition-colors overflow-hidden bg-[#22252A]"
        :class="
          index === activeIndex
            ? 'border-[#FF641E]'
            : 'border-[#383D43] hover:border-[#D4D5D0]'
        "
        :aria-current="index === activeIndex ? 'true' : undefined"
        @click="activeIndex = index"
      >
        <div class="aspect-[16/10] overflow-hidden bg-[#17191C]">
          <img
            :src="img.src"
            :alt="getLocalizedText(img.alt, currentLocale)"
            class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            loading="lazy"
          >
        </div>
      </button>
    </div>

    <!-- Teljes képernyős lightbox modális ablak -->
    <Teleport to="body">
      <div
        v-if="isLightboxOpen && activeImage"
        role="dialog"
        aria-modal="true"
        :aria-label="getLocalizedText(activeImage.caption, currentLocale)"
        class="fixed inset-0 z-50 bg-[#17191C]/96 flex flex-col justify-between p-4 sm:p-6"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div class="flex items-center justify-between gap-4 border-b border-[#383D43] pb-3">
          <span class="font-mono-tech text-xs uppercase tracking-wider text-[#FF641E]">
            {{ activeIndex + 1 }} / {{ filteredImages.length }} // {{ t(`gallery.categories.${activeImage.category}`) }}
          </span>
          <button
            ref="lightboxCloseRef"
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#383D43] bg-[#22252A] font-mono-tech text-xs uppercase text-[#F5F5F2] hover:border-[#FF641E]"
            :aria-label="t('gallery.closeLightbox')"
            @click="closeLightbox"
          >
            <X class="w-4 h-4" aria-hidden="true" />
            <span>{{ t('common.close') }}</span>
          </button>
        </div>

        <div class="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
          <button
            v-if="filteredImages.length > 1"
            type="button"
            class="mr-3 w-11 h-11 shrink-0 flex items-center justify-center border border-[#383D43] bg-[#22252A] text-[#F5F5F2] hover:border-[#FF641E]"
            :aria-label="t('gallery.prevImage')"
            @click="prevImage"
          >
            <ChevronLeft class="w-6 h-6" aria-hidden="true" />
          </button>

          <img
            :src="activeImage.src"
            :alt="getLocalizedText(activeImage.alt, currentLocale)"
            class="max-h-[75vh] max-w-full object-contain border border-[#383D43]"
          >

          <button
            v-if="filteredImages.length > 1"
            type="button"
            class="ml-3 w-11 h-11 shrink-0 flex items-center justify-center border border-[#383D43] bg-[#22252A] text-[#F5F5F2] hover:border-[#FF641E]"
            :aria-label="t('gallery.nextImage')"
            @click="nextImage"
          >
            <ChevronRight class="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <div class="border-t border-[#383D43] pt-3 text-center">
          <p class="text-sm text-[#F5F5F2]">
            {{ getLocalizedText(activeImage.caption, currentLocale) }}
          </p>
        </div>
      </div>
    </Teleport>
  </div>
</template>
