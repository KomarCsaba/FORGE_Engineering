/**
 * A FORGE Mérnöki Magazin hat kétnyelvű szakmai cikke.
 * Általános építési, tervezésszervezési és koordinációs elveket mutatnak be,
 * konkrét projektre vonatkozó statikai vagy kivitelezési utasítások nélkül.
 */

import type { Article } from '~/types/domain'

export const ARTICLES: Article[] = [
  {
    id: 'art-01',
    code: 'INS-01',
    slug: 'industrial-hall-design-principles',
    title: {
      hu: 'Egy ipari csarnok tervezésének főbb szempontjai',
      en: 'Key Engineering Considerations in Industrial Hall Design',
    },
    excerpt: {
      hu: 'Hogyan határozza meg a szerkezeti raszter, a hasznos belmagasság, az ipari padló és a teherforgalmi udvar együttesen egy csarnok hosszú távú használhatóságát.',
      en: 'How structural grids, clear height, floor slab geometry, and yard circulation jointly govern long-term industrial hall usability.',
    },
    category: { hu: 'Ipari tervezés', en: 'Industrial Design' },
    categoryId: 'industrial',
    publishedAt: '2026-09-14',
    readingTimeMinutes: 6,
    coverImage: {
      id: 'art-img-01',
      src: '/images/projects/interior-highbay-truss.jpg',
      alt: {
        hu: 'Nagy belmagasságú ipari csarnok acél rácsostartós tetőszerkezettel',
        en: 'High-bay industrial hall with steel roof trusses',
      },
      caption: {
        hu: 'Rácsostartós csarnoktér és egységes szerkezeti raszter',
        en: 'Long-span truss bay and uniform structural grid',
      },
      category: 'interior',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. A technológiából levezetett szerkezeti raszter',
          en: '1. Deriving the Structural Grid from Operations',
        },
        paragraphs: {
          hu: [
            'Egy ipari vagy logisztikai csarnok alapvető geometriai kerete a pillérkiosztás. A túl sűrű raszter korlátozza a raktári állványrendszerek vagy a gyártósorok átrendezhetőségét, míg az indokolatlanul nagy fesztávolság szükségtelenül megnöveli a tetőszerkezeti elemek tömegét és az alapozási terheket.',
            'A kiegyensúlyozott előkészítés során a várható anyagmozgatási folyosók, darupályák és gépsorok modulméreteiből indulunk ki, és ehhez igazítjuk a főtartók és másodlagos elemek rendszerét.',
          ],
          en: [
            'Column spacing forms the geometric backbone of any industrial or logistics facility. Overly dense grids restrict racking layouts and future production re-tooling, whereas excessive clear spans drive unnecessary roof steel weight and foundation reactions.',
            'Balanced planning derives bay dimensions from aisle widths, crane spans, and equipment modules rather than arbitrary symmetry.',
          ],
        },
        keyTakeaway: {
          hu: 'A pillérraszter kiválasztása közvetlenül befolyásolja a későbbi funkcióváltások rugalmasságát.',
          en: 'Column grid selection directly determines how easily an industrial bay adapts to future operational changes.',
        },
      },
      {
        heading: {
          hu: '2. Hasznos belmagasság és tetőtéri zónázás',
          en: '2. Clear Height and Overhead Service Zoning',
        },
        paragraphs: {
          hu: [
            'A névleges építménymagasság önmagában kevés információt ad: a ténylegesen hasznosítható belmagasságot a rácsostartók alsó övsíkja, a daruhidak, a sprinkler-vezetékek, a légtechnikai csatornák és a világítási sínek legalsó eleme határozza meg.',
            'Ezért célszerű már koncepciószinten szeparált magassági sávokat kijelölni az épületgépészet és a villamosság számára, gyakran a tartószerkezeti rácsostartók magassági zónáján belül vezetve a főgerinceket.',
          ],
          en: [
            'Nominal eaves height alone rarely tells the full story: usable clear height is governed by the lowest obstruction among truss bottom chords, bridge cranes, sprinkler mains, HVAC trunks, and lighting rows.',
            'Allocating dedicated elevation bands early—often threading main MEP runs within structural truss depth—preserves operational headroom.',
          ],
        },
      },
      {
        heading: {
          hu: '3. Az ipari padló és az udvari logisztika összhangja',
          en: '3. Aligning Slab Geometry with Yard Logistics',
        },
        paragraphs: {
          hu: [
            'A belső anyagmozgatás és a külső kamionforgalom találkozási pontján a kapukiosztás, a rámpamagasságok és a dilatációs mezők kiosztása együtt működik. A csarnoképület és a külső burkolt tér csak egységes forgalmi és vízelvezetési rendszerként tervezhető megbízhatóan.',
          ],
          en: [
            'At the interface between internal material handling and external freight traffic, dock aprons, leveler elevations, and slab joint patterns must function as one integrated circulation and drainage system.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-02', 'art-05'],
    relatedServiceIds: ['srv-industrial-halls', 'srv-structural-works'],
  },
  {
    id: 'art-02',
    code: 'INS-02',
    slug: 'multidisciplinary-coordination',
    title: {
      hu: 'Miért fontos a szakágak közötti koordináció?',
      en: 'Why Multidisciplinary Coordination Defines Delivery Quality',
    },
    excerpt: {
      hu: 'A legtöbb kivitelezési csúszás nem egyetlen szakág hibájából, hanem a szakágak találkozási felületein keletkező tisztázatlan csomópontokból ered.',
      en: 'Most field delays originate not inside a single engineering trade, but at unresolved interfaces between architecture, structure, and MEP.',
    },
    category: { hu: 'Koordináció', en: 'Coordination' },
    categoryId: 'coordination',
    publishedAt: '2026-09-28',
    readingTimeMinutes: 5,
    coverImage: {
      id: 'art-img-02',
      src: '/images/about/forge-studio-engineering.jpg',
      alt: {
        hu: 'Mérnöki tervezőirodai asztal rajzokkal és modellekkel',
        en: 'Engineering studio table with drawings and scale models',
      },
      caption: {
        hu: 'Szakági egyeztetés és közös tervellenőrzés',
        en: 'Cross-disciplinary review and drawing alignment',
      },
      category: 'technical',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. Az interfészek rejtett kockázata',
          en: '1. The Hidden Risk at Discipline Interfaces',
        },
        paragraphs: {
          hu: [
            'Egy komplex épületben a statika, az építészet, az épületgépészet, az erős- és gyengeáramú villamosság, valamint a tűzvédelem ugyanabban a fizikai térben osztozik. Ha az egyes szakterületek egymástól elszigetelve dolgoznak, az áttörések, konzolok és gépészeti aknák méretei könnyen ellentmondásba kerülnek.',
            'A helyszínen felfedezett ütközések utólagos vésést, újratervezést és a szakági alvállalkozók várakozását okozzák, ami közvetlenül rontja az ütemtervi fegyelmet.',
          ],
          en: [
            'In any complex facility, structure, architecture, HVAC, power, low-voltage, and fire protection compete for the same ceiling plenums, shafts, and structural penetrations. Isolated design silos inevitably produce conflicting blockouts and clashes.',
            'Discovering these conflicts during construction forces field core-drilling, redesign, and crew stand-downs that erode schedule reliability.',
          ],
        },
        keyTakeaway: {
          hu: 'A jó koordináció a tervezőasztalnál oldja fel azokat az ütközéseket, amelyek a helyszínen már csak költséges átalakítással kezelhetők.',
          en: 'Effective coordination resolves physical conflicts on screen while changes cost hours, not weeks on site.',
        },
      },
      {
        heading: {
          hu: '2. Rendszeres koordinációs ciklusok és felelősségi mátrix',
          en: '2. Structured Review Cadence and Interface Matrices',
        },
        paragraphs: {
          hu: [
            'A hatékony műszaki koordináció nem egyszeri tervellenőrzés, hanem a koncepciótól a kiviteli fázis végéig tartó, felelősségi mátrixra épülő folyamat. Minden nyitott műszaki kérdéshez felelőst, határidőt és lezárási feltételt érdemes rendelni.',
          ],
          en: [
            'True coordination is not a one-off drawing check; it is an ongoing cadence backed by an interface responsibility matrix assigning clear ownership and closure deadlines to every open issue.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-03', 'art-01'],
    relatedServiceIds: ['srv-mep-coordination', 'srv-engineering-design'],
  },
  {
    id: 'art-03',
    code: 'INS-03',
    slug: 'role-of-bim-in-construction',
    title: {
      hu: 'A BIM szerepe a modern építőiparban',
      en: 'The Role of BIM in Modern Construction Workflows',
    },
    excerpt: {
      hu: 'Az épületinformációs modellezés valódi értéke nem a háromdimenziós látványban, hanem a megbízható adatszerkezetben és az ütközésmentesített folyamatokban rejlik.',
      en: 'The true value of Building Information Modeling lies not in 3D rendering, but in structured data integrity and clash-audited workflows.',
    },
    category: { hu: 'BIM & Digitalizáció', en: 'BIM & Digital' },
    categoryId: 'bim',
    publishedAt: '2026-10-09',
    readingTimeMinutes: 6,
    coverImage: {
      id: 'art-img-03',
      src: '/images/projects/gridworks-facility-cover.jpg',
      alt: {
        hu: 'Precíz beton és gépészeti homlokzatú műszaki létesítmény',
        en: 'Precision concrete and louvered technical utility facility',
      },
      caption: {
        hu: 'Digitálisan összehangolt műszaki létesítmény-koncepció',
        en: 'Digitally coordinated technical facility concept',
      },
      category: 'exterior',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. Közös adatkörnyezet és verzióbiztonság',
          en: '1. Common Data Environment and Version Integrity',
        },
        paragraphs: {
          hu: [
            'Nagy projektekben az egyik leggyakoribb hibaforrás az elavult tervváltozatok használata. A közös adatkörnyezet (CDE) egyértelmű jóváhagyási állapotokkal és egységes kódolással biztosítja, hogy minden résztvevő az aktuális műszaki tartalommal dolgozzon.',
          ],
          en: [
            'On complex builds, working off superseded drawings is a major source of rework. A Common Data Environment enforces clear status gates and consistent naming so every stakeholder references the current release.',
          ],
        },
        keyTakeaway: {
          hu: 'A BIM akkor működik jól, ha a modell, a mennyiségi táblázat és a helyszíni rajz ugyanabból az adatforrásból származik.',
          en: 'BIM delivers maximum reliability when models, quantity schedules, and field sheets derive from a single source of truth.',
        },
      },
      {
        heading: {
          hu: '2. Mennyiségkinyerés és üzemeltetési előkészítés',
          en: '2. Model-Linked Takeoffs and Handover Continuity',
        },
        paragraphs: {
          hu: [
            'A következetesen osztályozott modellelemek támogatják a költségtervezést, a beszerzési csomagok bontását, és a kivitelezés végén alapot adnak a megvalósulási nyilvántartás (as-built) összeállításához is.',
          ],
          en: [
            'Consistently classified model objects assist quantity verification during pre-construction and evolve naturally into structured as-built records for facility maintenance.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-02', 'art-04'],
    relatedServiceIds: ['srv-engineering-design', 'srv-cost-planning'],
  },
  {
    id: 'art-04',
    code: 'INS-04',
    slug: 'lifecycle-mindset-in-capital-projects',
    title: {
      hu: 'Mit jelent a beruházások életciklus-szemlélete?',
      en: 'What Lifecycle Thinking Means in Capital Projects',
    },
    excerpt: {
      hu: 'A beruházási döntések következményei az átadás után évtizedekig érvényesülnek a karbantarthatóságon, az energiaigényen és az átalakíthatóságon keresztül.',
      en: 'Capital project choices echo for decades after handover through maintainability, operational energy profile, and spatial adaptability.',
    },
    category: { hu: 'Életciklus', en: 'Lifecycle' },
    categoryId: 'lifecycle',
    publishedAt: '2026-10-22',
    readingTimeMinutes: 5,
    coverImage: {
      id: 'art-img-04',
      src: '/images/projects/meridian-campus-cover.jpg',
      alt: {
        hu: 'Tartós beton- és üvegszerkezetű irodakomplexum',
        en: 'Durable architectural concrete and glass office campus',
      },
      caption: {
        hu: 'Hosszú távú üzemeltethetőségre hangolt épületkoncepció',
        en: 'Building concept tuned for long-term serviceability',
      },
      category: 'completed',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. Az építési költségen túli üzemeltetési valóság',
          en: '1. Beyond Initial Construction Outlay',
        },
        paragraphs: {
          hu: [
            'Egy létesítmény teljes életciklusa során az üzemeltetési, karbantartási és időszakos korszerűsítési ráfordítások gyakran többszörösen meghaladják a kezdeti szerkezetépítési döntések különbségeit. A nehezen hozzáférhető gépészeti terek vagy az alacsony tartósságú burkolatok gyorsan visszafordítják a kezdeti megtakarítás látszatát.',
          ],
          en: [
            'Across a building’s operational life, maintenance access, component replacements, and utility demand routinely outweigh marginal upfront construction differences. Inaccessible plant zones or fragile finishes quickly erode initial savings.',
          ],
        },
        keyTakeaway: {
          hu: 'A karbantartható csomópont és a rugalmas térosztás a valódi hosszú távú értékállóság alapja.',
          en: 'Serviceable assemblies and adaptable structural bays form the foundation of durable long-term asset value.',
        },
      },
      {
        heading: {
          hu: '2. Átalakíthatóság és cserélhető rétegek',
          en: '2. Adaptability and Layered Replacement',
        },
        paragraphs: {
          hu: [
            'Az épület egyes rétegei – a vázszerkezet, a homlokzat, a gépészet és a belső térelválasztók – eltérő ütemben avulnak. Ha ezek szerkezetileg elválaszthatók maradnak, a gépészet vagy a belső irodatér korszerűsítése az elsődleges tartószerkezet megbontása nélkül végezhető el.',
          ],
          en: [
            'Primary structure, building skin, MEP distribution, and interior fit-outs age at different rates. Keeping these layers physically decoupled enables future modernization without disrupting the primary structural frame.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-06', 'art-01'],
    relatedServiceIds: ['srv-project-management', 'srv-building-renovation'],
  },
  {
    id: 'art-05',
    code: 'INS-05',
    slug: 'construction-site-logistics',
    title: {
      hu: 'A kivitelezési logisztika jelentősége',
      en: 'Why Construction Site Logistics Drives Schedule Predictability',
    },
    excerpt: {
      hu: 'A daruzási zónák, az anyagdepók, a beszállítási ablakok és a munkaterületi közlekedés megtervezése közvetlenül dönt a helyszíni termelékenységről.',
      en: 'Planning crane zones, laydown yards, delivery slots, and site circulation directly governs field productivity.',
    },
    category: { hu: 'Kivitelezés', en: 'Site Execution' },
    categoryId: 'logistics',
    publishedAt: '2026-11-05',
    readingTimeMinutes: 5,
    coverImage: {
      id: 'art-img-05',
      src: '/images/projects/construction-steel-erection.jpg',
      alt: {
        hu: 'Előregyártott pillérek és acél rácsostartók darus szerelése',
        en: 'Crane-assisted erection of precast concrete columns and steel trusses',
      },
      caption: {
        hu: 'Fegyelmezett munkaterületi logisztika és daruzási zónák',
        en: 'Disciplined site logistics and crane reach planning',
      },
      category: 'construction',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. A munkaterület mint ideiglenes gyártóüzem',
          en: '1. Treating the Jobsite as a Temporary Assembly Yard',
        },
        paragraphs: {
          hu: [
            'Különösen nagy méretű előregyártott elemek vagy hosszú acél rácsostartók beemelésekor az anyagáramlás pontos ütemezése nélkül a helyszín gyorsan eltorlaszolódik. A többszöri anyagmozgatás nemcsak időveszteség, hanem sérülési és biztonsági kockázat is.',
          ],
          en: [
            'When erecting heavy precast columns or long-span steel trusses, uncoordinated deliveries quickly congest the site. Double-handling materials wastes crane hooks and introduces avoidable damage and safety exposure.',
          ],
        },
        keyTakeaway: {
          hu: 'A fázisolt felvonulási terv ugyanolyan fontos dokumentum, mint maga az építési ütemterv.',
          en: 'A phased site logistics plan is just as critical to schedule reliability as the master Gantt chart.',
        },
      },
      {
        heading: {
          hu: '2. Fázisonként változó helyszíni elrendezés',
          en: '2. Dynamic Logistics Across Construction Phases',
        },
        paragraphs: {
          hu: [
            'A mélyépítési, szerkezetépítési és szakági befejező szakaszokban teljesen eltérő szállítási járművek és tárolási igények jelennek meg. Ezért a helyszíni logisztikai tervet fázisokra bontva érdemes aktualizálni.',
          ],
          en: [
            'Substructure earthworks, structural erection, and interior MEP fit-out involve completely different vehicle profiles and staging needs, requiring phased updates to the site logistics layout.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-01', 'art-02'],
    relatedServiceIds: ['srv-general-contracting', 'srv-project-management'],
  },
  {
    id: 'art-06',
    code: 'INS-06',
    slug: 'modernizing-existing-buildings',
    title: {
      hu: 'Meglévő épületek korszerűsítésének kihívásai',
      en: 'Engineering Challenges in Modernizing Existing Buildings',
    },
    excerpt: {
      hu: 'Hogyan lehet a hiányos archív tervekből, a meglévő szerkezeti korlátokból és a városi környezetből kiindulva kiszámítható felújítási projektet építeni.',
      en: 'Building predictable retrofit delivery despite incomplete legacy drawings, structural constraints, and tight urban surroundings.',
    },
    category: { hu: 'Épületfelújítás', en: 'Modernization' },
    categoryId: 'retrofit',
    publishedAt: '2026-11-19',
    readingTimeMinutes: 6,
    coverImage: {
      id: 'art-img-06',
      src: '/images/projects/urban-core-retrofit-cover.jpg',
      alt: {
        hu: 'Városi beton irodaépület moduláris homlokzati korszerűsítése',
        en: 'Urban concrete office building undergoing modular facade retrofit',
      },
      caption: {
        hu: 'Fázisolt homlokzati és szerkezeti korszerűsítés',
        en: 'Phased facade and structural modernization',
      },
      category: 'construction',
      width: 1600,
      height: 1000,
    },
    sections: [
      {
        heading: {
          hu: '1. A digitális felmérés megelőzi a tervezést',
          en: '1. Digital Condition Capture Before Redesign',
        },
        paragraphs: {
          hu: [
            'Idősebb ipari vagy városi épületeknél az archív tervek sokszor nem tükrözik a későbbi átalakításokat és a valódi szerkezeti méreteket. A 3D lézerszkennelés és a célzott roncsolásos vagy műszeres feltárás biztos alapot ad az új gépészeti és építészeti rendszerek beillesztéséhez.',
          ],
          en: [
            'For older industrial or urban assets, legacy paper drawings rarely match past field modifications. Combining 3D laser scanning with targeted structural probes establishes a trustworthy baseline for new interventions.',
          ],
        },
        keyTakeaway: {
          hu: 'Felújításnál a legnagyobb időnyereséget a korai, pontos állapotrögzítés adja.',
          en: 'In retrofit projects, thorough early condition surveying yields the highest schedule protection.',
        },
      },
      {
        heading: {
          hu: '2. Korlátozott logisztika és szomszédos üzemelés',
          en: '2. Constrained Access and Adjacent Operations',
        },
        paragraphs: {
          hu: [
            'Belvárosi környezetben vagy részben üzemelő telephelyeken a bontási anyag elszállítása, a zaj- és porvédelem, valamint a közművek szakaszos átkötése szoros napi ütemezést igényel.',
          ],
          en: [
            'On tight city plots or partially active campuses, debris haul-out, acoustic and dust containment, and staged utility cutovers demand tight daily sequencing.',
          ],
        },
      },
    ],
    relatedArticleIds: ['art-04', 'art-03'],
    relatedServiceIds: ['srv-building-renovation', 'srv-structural-works'],
  },
]
