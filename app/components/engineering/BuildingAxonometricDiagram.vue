<script setup lang="ts">
import { Layers, ListTree } from '@lucide/vue'
import { BUILDING_LAYERS } from '~/content/engineering/competencies'
import type { BuildingLayerSpec, LocaleCode } from '~/types/domain'
import { getLocalizedList, getLocalizedText } from '~/utils/formatting'

/**
 * Egyedi, SVG-alapú axonometrikus épületrendszer-illusztráció.
 * Billentyűzettel és egérrel/érintéssel egyaránt kezelhető rétegkiválasztás,
 * szöveges alternatívával és koncepcionális tájékoztatóval.
 */
const { locale, t } = useI18n()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))

const selectedLayerId = ref<BuildingLayerSpec['id']>('structure')
const showTextAlternative = ref(false)

const selectedLayer = computed<BuildingLayerSpec>(
  () => BUILDING_LAYERS.find((layer) => layer.id === selectedLayerId.value) ?? BUILDING_LAYERS[0]!,
)

function selectLayer(id: BuildingLayerSpec['id']) {
  selectedLayerId.value = id
}

function handleLayerKeydown(event: KeyboardEvent, index: number) {
  let nextIndex = -1
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    nextIndex = (index + 1) % BUILDING_LAYERS.length
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + BUILDING_LAYERS.length) % BUILDING_LAYERS.length
  }
  if (nextIndex >= 0) {
    event.preventDefault()
    const target = BUILDING_LAYERS[nextIndex]
    if (target) {
      selectedLayerId.value = target.id
      nextTick(() => {
        document.getElementById(`axon-layer-btn-${target.id}`)?.focus()
      })
    }
  }
}
</script>

<template>
  <div class="border border-[#383D43] bg-[#17191C] text-[#F5F5F2]">
    <div class="px-5 py-4 border-b border-[#383D43] bg-[#22252A] flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2.5">
        <Layers class="w-4 h-4 text-[#FF641E]" aria-hidden="true" />
        <span class="font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0]">
          {{ t('engineeringPage.diagramDisclaimer') }}
        </span>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-3 py-1.5 border border-[#383D43] bg-[#17191C] font-mono-tech text-xs uppercase tracking-wider text-[#D4D5D0] hover:border-[#FF641E] hover:text-[#F5F5F2]"
        :aria-pressed="showTextAlternative"
        @click="showTextAlternative = !showTextAlternative"
      >
        <ListTree class="w-3.5 h-3.5 text-[#FF641E]" aria-hidden="true" />
        <span>{{ t('engineeringPage.diagramTextAlternative') }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12">
      <!-- Bal oldali rétegválasztó gombok -->
      <div class="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#383D43] p-5 space-y-2.5">
        <p class="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A2A8B0] mb-3">
          01–06 // BUILDING LAYERS
        </p>
        <button
          v-for="(layer, idx) in BUILDING_LAYERS"
          :id="`axon-layer-btn-${layer.id}`"
          :key="layer.id"
          type="button"
          class="w-full text-left px-3.5 py-3 border transition-colors"
          :class="
            selectedLayerId === layer.id
              ? 'border-[#FF641E] bg-[#22252A] text-[#F5F5F2]'
              : 'border-[#383D43] bg-[#1B1E23] text-[#D4D5D0] hover:border-[#777D84]'
          "
          :aria-pressed="selectedLayerId === layer.id"
          @click="selectLayer(layer.id)"
          @keydown="handleLayerKeydown($event, idx)"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-tech text-xs font-semibold text-[#FF641E]">{{ layer.code }}</span>
            <span class="font-mono-tech text-[11px] text-[#A2A8B0]">
              {{ getLocalizedText(layer.discipline, currentLocale) }}
            </span>
          </div>
          <p class="font-display text-lg uppercase font-semibold mt-0.5">
            {{ getLocalizedText(layer.title, currentLocale) }}
          </p>
        </button>
      </div>

      <!-- Középső interaktív axonometrikus SVG ábra -->
      <div class="lg:col-span-8 p-4 sm:p-6 forge-blueprint-grid flex flex-col justify-between">
        <div class="relative w-full">
          <svg
            viewBox="0 0 880 540"
            class="w-full h-auto select-none"
            role="group"
            :aria-label="t('engineeringPage.diagramTitle')"
          >
            <!-- Koordinátatengelyek a háttérben -->
            <g stroke="#383D43" stroke-width="1" stroke-dasharray="4 4" opacity="0.65">
              <line x1="80" y1="440" x2="800" y2="440" />
              <line x1="440" y1="40" x2="440" y2="500" />
              <line x1="140" y1="360" x2="740" y2="120" />
              <line x1="140" y1="180" x2="740" y2="420" />
            </g>

            <!-- 1. ALAPOZÁS ÉS ALÉPÍTMÉNY -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'foundation' ? 1 : 0.42"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[0]!.title, currentLocale)"
              @click="selectLayer('foundation')"
              @keydown.enter.prevent="selectLayer('foundation')"
              @keydown.space.prevent="selectLayer('foundation')"
            >
              <!-- Izometrikus alaplemez -->
              <polygon
                points="440,485 730,365 440,245 150,365"
                fill="#22252A"
                :stroke="selectedLayerId === 'foundation' ? '#FF641E' : '#777D84'"
                :stroke-width="selectedLayerId === 'foundation' ? 3 : 1.5"
              />
              <polygon
                points="150,365 440,485 440,512 150,392"
                fill="#17191C"
                :stroke="selectedLayerId === 'foundation' ? '#FF641E' : '#777D84'"
                stroke-width="1.5"
              />
              <polygon
                points="440,485 730,365 730,392 440,512"
                fill="#1B1E23"
                :stroke="selectedLayerId === 'foundation' ? '#FF641E' : '#777D84'"
                stroke-width="1.5"
              />
              <!-- Pontalapok -->
              <g :stroke="selectedLayerId === 'foundation' ? '#FF641E' : '#A2A8B0'" stroke-width="1.5" fill="#17191C">
                <polygon points="440,340 465,330 440,320 415,330" />
                <polygon points="315,392 340,382 315,372 290,382" />
                <polygon points="565,392 590,382 565,372 540,382" />
                <polygon points="440,442 465,432 440,422 415,432" />
              </g>
            </g>

            <!-- 2. TARTÓSZERKEZET (Pillérek és rácsostartók) -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'structure' ? 1 : 0.45"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[1]!.title, currentLocale)"
              @click="selectLayer('structure')"
              @keydown.enter.prevent="selectLayer('structure')"
              @keydown.space.prevent="selectLayer('structure')"
            >
              <g
                :stroke="selectedLayerId === 'structure' ? '#FF641E' : '#D4D5D0'"
                :stroke-width="selectedLayerId === 'structure' ? 3 : 2"
                fill="none"
              >
                <!-- Fő pillérek -->
                <line x1="210" y1="355" x2="210" y2="210" />
                <line x1="325" y1="402" x2="325" y2="257" />
                <line x1="440" y1="450" x2="440" y2="305" />
                <line x1="555" y1="402" x2="555" y2="257" />
                <line x1="670" y1="355" x2="670" y2="210" />
                <line x1="440" y1="260" x2="440" y2="115" />
                <line x1="325" y1="307" x2="325" y2="162" />
                <line x1="555" y1="307" x2="555" y2="162" />
                <!-- Tetőfőtartók -->
                <polygon points="440,115 670,210 440,305 210,210" />
                <line x1="325" y1="162" x2="555" y2="257" />
                <line x1="325" y1="257" x2="555" y2="162" />
              </g>
            </g>

            <!-- 3. HOMLOKZATI BUROK -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'facade' ? 1 : 0.35"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[2]!.title, currentLocale)"
              @click="selectLayer('facade')"
              @keydown.enter.prevent="selectLayer('facade')"
              @keydown.space.prevent="selectLayer('facade')"
            >
              <polygon
                points="180,355 440,462 440,320 180,213"
                fill="#22252A"
                fill-opacity="0.72"
                :stroke="selectedLayerId === 'facade' ? '#FF641E' : '#A2A8B0'"
                :stroke-width="selectedLayerId === 'facade' ? 3 : 1.5"
              />
              <polygon
                points="440,462 700,355 700,213 440,320"
                fill="#1B1E23"
                fill-opacity="0.78"
                :stroke="selectedLayerId === 'facade' ? '#FF641E' : '#A2A8B0'"
                :stroke-width="selectedLayerId === 'facade' ? 3 : 1.5"
              />
              <!-- Dokkolókapu kivágások -->
              <g :stroke="selectedLayerId === 'facade' ? '#FF641E' : '#D4D5D0'" stroke-width="1.5" fill="#17191C">
                <polygon points="225,360 265,377 265,322 225,305" />
                <polygon points="285,385 325,402 325,347 285,330" />
                <polygon points="345,410 385,427 385,372 345,355" />
                <polygon points="495,385 645,323 645,268 495,330" />
              </g>
            </g>

            <!-- 4. ÉPÜLETGÉPÉSZET (HVAC) -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'mep' ? 1 : 0.35"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[4]!.title, currentLocale)"
              @click="selectLayer('mep')"
              @keydown.enter.prevent="selectLayer('mep')"
              @keydown.space.prevent="selectLayer('mep')"
            >
              <g :stroke="selectedLayerId === 'mep' ? '#FF641E' : '#8FA3B8'" :stroke-width="selectedLayerId === 'mep' ? 4 : 2.5" fill="none">
                <polyline points="260,185 440,260 610,190" />
                <polyline points="320,160 500,235" />
                <polyline points="380,135 560,210" />
                <!-- Tetőgépészeti egység -->
                <polygon
                  points="440,150 495,128 440,105 385,128"
                  fill="#22252A"
                  :stroke="selectedLayerId === 'mep' ? '#FF641E' : '#8FA3B8'"
                  stroke-width="2"
                />
              </g>
            </g>

            <!-- 5. ELEKTROMOS ÉS GYENGEÁRAMÚ RENDSZEREK -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'electrical' ? 1 : 0.35"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[5]!.title, currentLocale)"
              @click="selectLayer('electrical')"
              @keydown.enter.prevent="selectLayer('electrical')"
              @keydown.space.prevent="selectLayer('electrical')"
            >
              <g :stroke="selectedLayerId === 'electrical' ? '#FF641E' : '#E0B45C'" :stroke-width="selectedLayerId === 'electrical' ? 3 : 1.75" stroke-dasharray="6 4" fill="none">
                <polyline points="230,245 440,332 650,245" />
                <polyline points="230,275 440,362 650,275" />
                <line x1="440" y1="332" x2="440" y2="430" />
                <rect x="426" y="405" width="28" height="24" fill="#17191C" stroke-dasharray="none" />
              </g>
            </g>

            <!-- 6. TETŐSZERKEZET ÉS FELÜLVILÁGÍTÓK (Kiemelve a tetején) -->
            <g
              class="cursor-pointer transition-opacity duration-200"
              :opacity="selectedLayerId === 'roof' ? 1 : 0.4"
              tabindex="0"
              role="button"
              :aria-label="getLocalizedText(BUILDING_LAYERS[3]!.title, currentLocale)"
              @click="selectLayer('roof')"
              @keydown.enter.prevent="selectLayer('roof')"
              @keydown.space.prevent="selectLayer('roof')"
            >
              <polygon
                points="440,42 700,148 440,254 180,148"
                fill="#22252A"
                fill-opacity="0.72"
                :stroke="selectedLayerId === 'roof' ? '#FF641E' : '#F5F5F2'"
                :stroke-width="selectedLayerId === 'roof' ? 3 : 1.75"
              />
              <!-- Felülvilágító sávok -->
              <g :stroke="selectedLayerId === 'roof' ? '#FF641E' : '#D4D5D0'" stroke-width="1.5" fill="#17191C">
                <polygon points="440,78 580,135 550,148 410,91" />
                <polygon points="365,109 505,166 475,179 335,122" />
                <polygon points="290,140 430,197 400,210 260,153" />
              </g>
            </g>

            <!-- Aktív réteg mutatócímke az SVG sarkában -->
            <g>
              <rect x="24" y="24" width="275" height="54" fill="#17191C" stroke="#383D43" />
              <rect x="24" y="24" width="6" height="54" fill="#FF641E" />
              <text x="44" y="45" fill="#FF641E" font-family="monospace" font-size="11">
                ACTIVE LAYER // {{ selectedLayer.code }}
              </text>
              <text x="44" y="65" fill="#F5F5F2" font-family="sans-serif" font-size="14" font-weight="700">
                {{ getLocalizedText(selectedLayer.title, currentLocale).toUpperCase() }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Kiválasztott réteg részletes műszaki ismertetője -->
        <div class="mt-4 p-5 border border-[#383D43] bg-[#22252A]">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="font-mono-tech text-xs text-[#FF641E] uppercase">
              {{ selectedLayer.code }} // {{ getLocalizedText(selectedLayer.discipline, currentLocale) }}
            </span>
          </div>
          <h3 class="font-display text-2xl font-bold uppercase text-[#F5F5F2]">
            {{ getLocalizedText(selectedLayer.title, currentLocale) }}
          </h3>
          <p class="mt-2 text-sm text-[#D4D5D0] leading-relaxed">
            {{ getLocalizedText(selectedLayer.summary, currentLocale) }}
          </p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#383D43]">
            <div>
              <p class="font-mono-tech text-[11px] uppercase tracking-wider text-[#A2A8B0] mb-2">
                {{ t('engineeringPage.keyElements') }}
              </p>
              <ul class="space-y-1.5 text-sm text-[#F5F5F2]">
                <li
                  v-for="item in getLocalizedList(selectedLayer.keyElements, currentLocale)"
                  :key="item"
                  class="flex items-start gap-2"
                >
                  <span class="w-1.5 h-1.5 bg-[#FF641E] mt-2 shrink-0" aria-hidden="true" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
            <div>
              <p class="font-mono-tech text-[11px] uppercase tracking-wider text-[#A2A8B0] mb-2">
                {{ t('engineeringPage.coordinationFocus') }}
              </p>
              <p class="text-sm text-[#D4D5D0] leading-relaxed">
                {{ getLocalizedText(selectedLayer.coordinationFocus, currentLocale) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Szöveges alternatíva minden rétegre -->
        <div v-if="showTextAlternative" class="mt-4 p-5 border border-[#383D43] bg-[#17191C]">
          <h4 class="font-mono-tech text-xs uppercase tracking-wider text-[#FF641E] mb-3">
            {{ t('engineeringPage.diagramTextAlternative') }}
          </h4>
          <dl class="space-y-3">
            <div
              v-for="layer in BUILDING_LAYERS"
              :key="layer.id"
              class="pb-3 border-b border-[#383D43]/60 last:border-b-0"
            >
              <dt class="font-mono-tech text-xs font-semibold text-[#F5F5F2]">
                {{ layer.code }} – {{ getLocalizedText(layer.title, currentLocale) }}
              </dt>
              <dd class="text-xs text-[#D4D5D0] mt-1">
                {{ getLocalizedText(layer.summary, currentLocale) }}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>
