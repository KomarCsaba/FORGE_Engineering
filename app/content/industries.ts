/**
 * A FORGE Engineering által lefedett iparágak definíciói (HU/EN).
 */

import type { Industry } from '~/types/domain'

export const INDUSTRIES: Industry[] = [
  {
    id: 'logistics',
    code: 'IND-01',
    name: {
      hu: 'Logisztika és disztribúció',
      en: 'Logistics & Distribution',
    },
    description: {
      hu: 'Nagy fesztávolságú raktárak, cross-dock csarnokok és automatizált áruelosztó központok műszaki megvalósítása.',
      en: 'Technical delivery of long-span warehouses, cross-dock hubs, and automated distribution facilities.',
    },
    focusAreas: {
      hu: [
        'Nagymértékben terhelhető ipari padlórendszerek',
        'Rámpás dokkolózónák és udvari kamionforgalmi logisztika',
        'Előregyártott vasbeton és acél vázszerkezetek',
      ],
      en: [
        'High-load industrial slab engineering',
        'Docking aprons and heavy-vehicle yard circulation',
        'Precast concrete and structural steel frame systems',
      ],
    },
  },
  {
    id: 'industrial_manufacturing',
    code: 'IND-02',
    name: {
      hu: 'Ipari gyártás',
      en: 'Industrial Manufacturing',
    },
    description: {
      hu: 'Technológiai igényekre szabott gyártócsarnokok, darupályás üzemterek és gépalapozási rendszerek.',
      en: 'Process-driven manufacturing halls, crane-bay production floors, and heavy equipment foundations.',
    },
    focusAreas: {
      hu: [
        'Technológiai gépészet és nagy teljesítményű villamos betáplálás',
        'Híddaruk és rezgéscsillapított alaptestek koordinációja',
        'Üzemfenntartás melletti szakaszos bővítési ütemezés',
      ],
      en: [
        'Process MEP and high-capacity electrical distribution',
        'Overhead crane runways and vibration-isolated foundations',
        'Phased expansion alongside active manufacturing lines',
      ],
    },
  },
  {
    id: 'commercial',
    code: 'IND-03',
    name: {
      hu: 'Kereskedelmi ingatlanok',
      en: 'Commercial Properties',
    },
    description: {
      hu: 'Nagy forgalmú kereskedelmi központok, bemutatóterek és vegyes funkciójú épületegyüttesek.',
      en: 'High-traffic retail centers, technical showrooms, and mixed-use commercial developments.',
    },
    focusAreas: {
      hu: [
        'Építészeti homlokzati rendszerek és üvegezett közlekedőterek',
        'Látogatói és teheráru-forgalmi útvonalak szétválasztása',
        'Üzemi közművek és bérlői kiépítések koordinációja',
      ],
      en: [
        'Architectural facade systems and glazed circulation zones',
        'Separation of visitor access and freight service corridors',
        'Core building services and tenant fit-out coordination',
      ],
    },
  },
  {
    id: 'office',
    code: 'IND-04',
    name: {
      hu: 'Irodai létesítmények',
      en: 'Office & Campus Facilities',
    },
    description: {
      hu: 'Rugalmas térosztású irodakomplexumok, kutatás-fejlesztési központok és mérnöki székházak.',
      en: 'Flexible-grid office complexes, R&D centers, and corporate engineering campuses.',
    },
    focusAreas: {
      hu: [
        'Raszteres szerkezeti és épületgépészeti zónázás',
        'Akusztikai komfort és homlokzati árnyékolástechnika',
        'Integrált épületfelügyeleti és energiaelosztási hálózatok',
      ],
      en: [
        'Modular structural and MEP distribution grids',
        'Acoustic zoning and engineered solar-control facades',
        'Integrated building management and power infrastructure',
      ],
    },
  },
  {
    id: 'residential',
    code: 'IND-05',
    name: {
      hu: 'Lakóingatlan-fejlesztés',
      en: 'Residential Development',
    },
    description: {
      hu: 'Többlakásos városi épületegyüttesek szerkezetépítése, generálkivitelezése és műszaki ellenőrzése.',
      en: 'Structural construction, general contracting, and technical control for multi-unit urban residential projects.',
    },
    focusAreas: {
      hu: [
        'Monolit vasbeton vázszerkezetek méretpontos kivitelezése',
        'Mélygarázsok és vízzáró alépítményi megoldások',
        'Felszálló strangok és lakásonkénti gépészeti koordináció',
      ],
      en: [
        'Precision cast-in-place reinforced concrete frames',
        'Subgrade garages and watertight basement structures',
        'Vertical riser shafts and unit-level MEP coordination',
      ],
    },
  },
  {
    id: 'infrastructure',
    code: 'IND-06',
    name: {
      hu: 'Infrastrukturális és műszaki létesítmények',
      en: 'Infrastructure & Technical Facilities',
    },
    description: {
      hu: 'Műszaki kiszolgáló bázisok, energetikai alállomási épületek és ipari parki közműlétesítmények.',
      en: 'Technical service depots, utility substation enclosures, and industrial park infrastructure buildings.',
    },
    focusAreas: {
      hu: [
        'Nagy teherbírású üzemi udvarok és közműalagutak',
        'Speciális gépészeti és védelmi burkolati rendszerek',
        'Szigorú ütemezésű kulcsrakész műszaki átadás',
      ],
      en: [
        'Heavy-duty service yards and utility trench networks',
        'Specialized mechanical enclosures and protective claddings',
        'Strictly scheduled turnkey technical commissioning',
      ],
    },
  },
  {
    id: 'renovation',
    code: 'IND-07',
    name: {
      hu: 'Épületkorszerűsítés és felújítás',
      en: 'Building Modernization & Retrofit',
    },
    description: {
      hu: 'Meglévő ipari, irodai és városi épületek szerkezeti megerősítése, energetikai és gépészeti megújítása.',
      en: 'Structural strengthening, thermal envelope upgrades, and MEP renewal of existing industrial and urban assets.',
    },
    focusAreas: {
      hu: [
        '3D lézerszkennelésre épülő felmérési és BIM-rekonstrukció',
        'Meglévő tartószerkezetek teherbírás-növelése és átalakítása',
        'Fázisolt kivitelezés korlátozott városi vagy üzemi környezetben',
      ],
      en: [
        '3D laser-scan survey and as-built BIM reconstruction',
        'Strengthening and reconfiguration of existing primary frames',
        'Phased execution within constrained urban or active sites',
      ],
    },
  },
]
