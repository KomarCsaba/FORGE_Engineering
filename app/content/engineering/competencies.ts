/**
 * Mérnöki kompetenciák, interaktív épületrendszer-rétegek, kivitelezési folyamatfázisok
 * és fenntarthatósági elvek adatfájlja.
 */

import type {
  BuildingLayerSpec,
  EngineeringCompetency,
  LocalizedStringArray,
  LocalizedText,
} from '~/types/domain'

export const ENGINEERING_COMPETENCIES: EngineeringCompetency[] = [
  {
    id: 'comp-structural',
    code: 'ENG-01',
    title: { hu: 'Szerkezeti koordináció', en: 'Structural Coordination' },
    summary: {
      hu: 'Acél, előregyártott és monolit vasbeton rendszerek geometriai és csomóponti összehangolása.',
      en: 'Geometric and connection-level alignment across steel, precast, and cast-in-place concrete systems.',
    },
    details: {
      hu: 'A tartószerkezeti csomópontok, gépészeti áttörések és alapozási csatlakozások korai egyeztetése megelőzi a helyszíni utómunkát és a kivitelezési csúszásokat.',
      en: 'Early alignment of structural joints, MEP penetrations, and foundation interfaces prevents field rework and schedule slippage.',
    },
    deliverables: {
      hu: ['Áttörési és bebetonozott elem tervjegyzék', 'Csomóponti ütközésvizsgálati riport'],
      en: ['Penetration & embed schedule', 'Joint clash-detection report'],
    },
    relatedServiceIds: ['srv-structural-works', 'srv-engineering-design'],
  },
  {
    id: 'comp-bim',
    code: 'ENG-02',
    title: { hu: 'Épületinformációs modellezés (BIM)', en: 'Building Information Modeling (BIM)' },
    summary: {
      hu: 'Közös adatkörnyezetben vezetett, szakágakon átívelő 3D koordinációs modellek.',
      en: 'Cross-disciplinary 3D coordination models managed in a structured Common Data Environment.',
    },
    details: {
      hu: 'A digitális modell nem látványelem, hanem a mennyiségkinyerés, az ütközésvizsgálat és a kivitelezési fázisok ellenőrzésének elsődleges műszaki forrása.',
      en: 'Digital models serve not as visuals, but as the primary engineering source for quantity takeoffs, clash audits, and construction sequencing.',
    },
    deliverables: {
      hu: ['Közös federált BIM-modell', 'Szakági ütközési mátrix'],
      en: ['Federated BIM coordination model', 'Discipline clash matrix'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-mep-coordination'],
  },
  {
    id: 'comp-design',
    code: 'ENG-03',
    title: { hu: 'Műszaki tervezés', en: 'Technical Design' },
    summary: {
      hu: 'Funkcionális alaprajzi rendszerek és műszaki specifikációk kidolgozása kivitelezhetőségi fókusszal.',
      en: 'Development of functional spatial layouts and technical specifications with constructability focus.',
    },
    details: {
      hu: 'Minden építészeti és gépészeti megoldást a későbbi gyárthatóság, szerelhetőség és üzemeltethetőség szempontrendszerén keresztül vizsgálunk.',
      en: 'Every architectural and mechanical decision is evaluated through the lens of fabrication feasibility, installation sequence, and maintainability.',
    },
    deliverables: {
      hu: ['Koncepcionális műszaki leírás', 'Részletrajzi csomagstruktúra'],
      en: ['Conceptual technical specification', 'Detail drawing package structure'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-industrial-halls'],
  },
  {
    id: 'comp-precon',
    code: 'ENG-04',
    title: { hu: 'Kivitelezési előkészítés', en: 'Pre-Construction Engineering' },
    summary: {
      hu: 'Tervfelülvizsgálat, felvonulási szervezés és technológiai sorrendek meghatározása.',
      en: 'Drawing audits, site mobilization planning, and construction sequencing definition.',
    },
    details: {
      hu: 'A kivitelezés megkezdése előtt tisztázzuk a daruzási zónákat, az anyagmozgatási útvonalakat és a kritikus hosszú átfutású beszerzéseket.',
      en: 'Before mobilization, crane zones, material staging routes, and long-lead procurement items are mapped into a clear execution plan.',
    },
    deliverables: {
      hu: ['Felvonulási és logisztikai terv', 'Műszaki előkészítési ellenőrzőlista'],
      en: ['Site mobilization & logistics layout', 'Pre-construction readiness checklist'],
    },
    relatedServiceIds: ['srv-cost-planning', 'srv-general-contracting'],
  },
  {
    id: 'comp-scheduling',
    code: 'ENG-05',
    title: { hu: 'Építési ütemezés', en: 'Construction Scheduling' },
    summary: {
      hu: 'Kritikus út elemzésére és párhuzamos szakági ütemekre épülő munkafolyamat-tervezés.',
      en: 'Critical-path scheduling and parallel trade sequencing for complex project delivery.',
    },
    details: {
      hu: 'A szerkezetépítés, burkolás és gépészeti szerelés átfedéseit zónásított ütemtervben kezeljük a torlódások elkerülése érdekében.',
      en: 'Overlaps between structure, enclosure, and MEP rough-in are managed via zoned schedules to avoid site congestion.',
    },
    deliverables: {
      hu: ['Mérföldkő- és fázisütemterv', 'Zónásított szakági ütemezési terv'],
      en: ['Master milestone schedule', 'Zoned trade lookahead plan'],
    },
    relatedServiceIds: ['srv-project-management', 'srv-general-contracting'],
  },
  {
    id: 'comp-qa',
    code: 'ENG-06',
    title: { hu: 'Minőségbiztosítás', en: 'Quality Assurance' },
    summary: {
      hu: 'Mérési pontokra, átvételi protokollokra és helyszíni ellenőrzésekre épülő kontrollrendszer.',
      en: 'Field inspection system anchored by hold points, tolerances, and handover protocols.',
    },
    details: {
      hu: 'Minden szerkezeti és szakági munkafázis lezárását dokumentált ellenőrzési lépések előzik meg a következő szakág belépése előtt.',
      en: 'Completion of every structural and trade phase requires documented inspection sign-off before subsequent trades enter the zone.',
    },
    deliverables: {
      hu: ['Mintavételi és ellenőrzési terv', 'Hiánypótlási és átvételi jegyzőkönyv-sablon'],
      en: ['Inspection and test plan framework', 'Punch-list and handover protocol template'],
    },
    relatedServiceIds: ['srv-project-management', 'srv-structural-works'],
  },
  {
    id: 'comp-docs',
    code: 'ENG-07',
    title: { hu: 'Digitális dokumentáció', en: 'Digital Documentation' },
    summary: {
      hu: 'Verziókövetett tervnyilvántartás és strukturált megvalósulási dokumentációs átadás.',
      en: 'Revision-controlled drawing logs and structured as-built handover packages.',
    },
    details: {
      hu: 'A kivitelezés során keletkező minden műszaki módosítás és jegyzőkönyv visszakereshető, kódolt struktúrában rögzül.',
      en: 'All field revisions, RFIs, and inspection records generated during execution are indexed in a traceable coded archive.',
    },
    deliverables: {
      hu: ['Tervváltozás-követési napló', 'Strukturált D&O átadási struktúra'],
      en: ['Drawing revision control log', 'Structured O&M handover archive'],
    },
    relatedServiceIds: ['srv-project-management', 'srv-engineering-design'],
  },
  {
    id: 'comp-cost',
    code: 'ENG-08',
    title: { hu: 'Költségkontroll', en: 'Cost Control' },
    summary: {
      hu: 'Szakági csomagokra bontott műszaki költségtervezés és változáskezelés.',
      en: 'Trade-package cost planning, technical value alignment, and variation tracking.',
    },
    details: {
      hu: 'A műszaki alternatívák összehasonlítását tételes mennyiségi bontással támogatjuk, átláthatóvá téve a tervezési döntések hatását.',
      en: 'Technical alternatives are compared through itemized quantity breakdowns so the scope impact of every design choice stays transparent.',
    },
    deliverables: {
      hu: ['Műszaki költségkeret-bontás', 'Változáskezelési értékelőlap'],
      en: ['Technical cost breakdown structure', 'Change-order evaluation log'],
    },
    relatedServiceIds: ['srv-cost-planning', 'srv-project-management'],
  },
  {
    id: 'comp-mep',
    code: 'ENG-09',
    title: { hu: 'Szakági együttműködés', en: 'Multidisciplinary Collaboration' },
    summary: {
      hu: 'Építészet, statika, gépészet, villamosság és technológia összehangolt vezetése.',
      en: 'Synchronized technical leadership across architecture, structure, HVAC, electrical, and process trades.',
    },
    details: {
      hu: 'A rendszeres műszaki koordinációs fórumok biztosítják, hogy a különböző szakágak tervezési és kivitelezési felületei illeszkedjenek egymáshoz.',
      en: 'Structured technical coordination reviews ensure interfaces between all engineering disciplines remain aligned through construction.',
    },
    deliverables: {
      hu: ['Szakági interfész-mátrix', 'Heti műszaki koordinációs jegyzőkönyv'],
      en: ['Discipline interface matrix', 'Weekly technical coordination log'],
    },
    relatedServiceIds: ['srv-mep-coordination', 'srv-general-contracting'],
  },
]

export const BUILDING_LAYERS: BuildingLayerSpec[] = [
  {
    id: 'foundation',
    code: 'SYS-01',
    title: { hu: 'Alapozás és alépítmény', en: 'Foundation & Substructure' },
    discipline: { hu: 'Geotechnika / Mélyépítés', en: 'Geotechnical / Substructure' },
    summary: {
      hu: 'Pontalapok, cölöpösszefogó gerendák, közműalagutak és nagy teherbírású ipari padlólemezek koncepcionális rendszere.',
      en: 'Conceptual system of pad footings, pile caps, utility trenches, and heavy-load industrial floor slabs.',
    },
    keyElements: {
      hu: [
        'Teherelosztó vasbeton alaptestek és kehelyalapok',
        'Dilatált, szálerősített ipari aljzatlemez',
        'Közmű-bevezetési védőcsövezés és vízelvezetés',
      ],
      en: [
        'Load-distributing reinforced concrete footings and pocket bases',
        'Joint-controlled industrial ground-bearing slab',
        'Utility entry sleeves and perimeter drainage lines',
      ],
    },
    coordinationFocus: {
      hu: 'A talajmechanikai adottságok, a gépalap-terhek és az alaptestek alatti közműnyomvonalak korai összehangolása.',
      en: 'Early alignment of soil conditions, equipment pad loads, and below-slab utility routing.',
    },
  },
  {
    id: 'structure',
    code: 'SYS-02',
    title: { hu: 'Tartószerkezet', en: 'Primary Structural Frame' },
    discipline: { hu: 'Statika / Szerkezetépítés', en: 'Structural Engineering' },
    summary: {
      hu: 'Előregyártott vasbeton pillérváz és nagy fesztávolságú acél rácsostartós csarnokszerkezet hibrid koncepciója.',
      en: 'Hybrid structural concept combining precast concrete columns with long-span steel truss framing.',
    },
    keyElements: {
      hu: [
        'Raszterhálóba rendezett főtartó pillérek',
        'Acél rácsostartók és merevítő szélrácsok',
        'Darupálya-konzolok és galériafödémek',
      ],
      en: [
        'Grid-aligned primary structural columns',
        'Steel roof trusses and lateral bracing bays',
        'Crane runway brackets and mezzanine deck frames',
      ],
    },
    coordinationFocus: {
      hu: 'A szerkezeti raszter, a belmagassági igények és a gépészeti főnyomvonalak térbeli elválasztása.',
      en: 'Spatial separation between structural grid depth, clear height requirements, and primary MEP corridors.',
    },
  },
  {
    id: 'facade',
    code: 'SYS-03',
    title: { hu: 'Homlokzati burok', en: 'Facade & Building Envelope' },
    discipline: { hu: 'Építészet / Burkolástechnika', en: 'Architecture / Envelope' },
    summary: {
      hu: 'Hőszigetelt szendvicspanel-rendszerek, alumínium függönyfalak és ipari kapuzónák rétegrendi összefüggése.',
      en: 'Integrated assembly of insulated cladding panels, aluminum curtain walls, and industrial dock apertures.',
    },
    keyElements: {
      hu: [
        'Vízszintes és függőleges kiosztású fém szendvicspanelek',
        'Irodazóna-függönyfal hőhídmentes csatlakozással',
        'Dokkolókapuk és ütközésvédelmi szegélyek',
      ],
      en: [
        'Modular insulated metal cladding panels',
        'Thermal-break aluminum curtain wall bays for office zones',
        'Dock leveler portals and impact-protected jamb details',
      ],
    },
    coordinationFocus: {
      hu: 'A másodlagos vázszerkezet, a csapadékvíz-zárás és a homlokzati nyílászárók méretpontos illesztése.',
      en: 'Precision alignment of secondary girts, weather-tight joints, and architectural glazing openings.',
    },
  },
  {
    id: 'roof',
    code: 'SYS-04',
    title: { hu: 'Tetőszerkezet és felülvilágítók', en: 'Roof Structure & Skylights' },
    discipline: { hu: 'Tetőszigetelés / Acélszerkezet', en: 'Roofing / Structural Deck' },
    summary: {
      hu: 'Trapézlemez teherhordó héjazat, réteges lapostető-szigetelés, füstelvezető kupolák és vízelvezetési ejtők.',
      en: 'Structural trapezoidal decking, multi-layer flat roof membrane, smoke vents, and siphonic roof drainage.',
    },
    keyElements: {
      hu: [
        'Trapézlemez héjazat és hőszigetelő rétegrend',
        'Természetes bevilágító és hő- és füstelvezető sávok',
        'Gépészeti tetőegységek fogadókeretei',
      ],
      en: [
        'Load-bearing corrugated deck and thermal insulation assembly',
        'Daylight strips and integrated smoke-ventilation hatches',
        'Structural curbs for rooftop HVAC equipment',
      ],
    },
    coordinationFocus: {
      hu: 'A tetőn elhelyezett gépészeti berendezések terheinek és áttöréseinek csomóponti védelme.',
      en: 'Structural load transfer and waterproof detailing around rooftop mechanical units and penetrations.',
    },
  },
  {
    id: 'mep',
    code: 'SYS-05',
    title: { hu: 'Épületgépészet (HVAC)', en: 'Mechanical Systems (HVAC)' },
    discipline: { hu: 'Épületgépészet', en: 'Mechanical / HVAC' },
    summary: {
      hu: 'Légkezelő fővezetékek, ipari hűtő-fűtő sugárzó rendszerek és tűzvédelmi oltóhálózatok térbeli vezetése.',
      en: 'Spatial routing of air-handling trunks, industrial radiant conditioning zones, and fire suppression grids.',
    },
    keyElements: {
      hu: [
        'Rácsostartók között vezetett fő légtechnikai csatornák',
        'Zónásított hűtési-fűtési elosztóhálózat',
        'Sprinkler-fővezetékek és gépészeti központ',
      ],
      en: [
        'Primary ductwork threaded through roof truss depth',
        'Zoned heating and cooling distribution headers',
        'Fire suppression main loops and central plant room',
      ],
    },
    coordinationFocus: {
      hu: 'Ütközésmentes magassági kiosztás a daruzási tér, a sprinkler-hálózat és a világítási sávok között.',
      en: 'Clash-free elevation zoning across crane clearance, sprinkler grids, and overhead lighting rows.',
    },
  },
  {
    id: 'electrical',
    code: 'SYS-06',
    title: { hu: 'Elektromos és gyengeáramú rendszerek', en: 'Electrical & Low-Voltage Systems' },
    discipline: { hu: 'Erős- és gyengeáram', en: 'Electrical & Controls' },
    summary: {
      hu: 'Kábel-tálcarendszerek, transzformátor-csatlakozások, ipari világítási sínek és épületfelügyeleti hálózat.',
      en: 'Cable-tray corridors, substation feeders, high-bay lighting busbars, and building automation networks.',
    },
    keyElements: {
      hu: [
        'Erős- és gyengeáramú fő kábeltálca-folyosók',
        'Zónásított ipari LED-világítás és vészvilágítás',
        'Tűzjelző, beléptető és BMS szenzorhálózat',
      ],
      en: [
        'Segregated high- and low-voltage cable tray corridors',
        'Zoned industrial high-bay lighting and emergency circuits',
        'Fire alarm, access control, and BMS telemetry loops',
      ],
    },
    coordinationFocus: {
      hu: 'A gyengeáramú és erősáramú nyomvonalak szeparációja, valamint a karbantartási hozzáférhetőség biztosítása.',
      en: 'Physical separation of power and data trays plus clear maintenance access to distribution panels.',
    },
  },
]

export interface ProcessPhaseItem {
  id: string
  number: string
  title: LocalizedText
  summary: LocalizedText
  tasks: LocalizedStringArray
  participants: LocalizedStringArray
  deliverables: LocalizedStringArray
  relatedServiceIds: string[]
}

export const CONSTRUCTION_PROCESS_PHASES: ProcessPhaseItem[] = [
  {
    id: 'phase-01',
    number: '01',
    title: { hu: 'Igényfelmérés és konzultáció', en: 'Needs Assessment & Consultation' },
    summary: {
      hu: 'Az üzleti, technológiai és térbeli követelmények strukturált feltárása a beruházási célok rögzítéséhez.',
      en: 'Structured discovery of operational, technological, and spatial requirements to anchor project goals.',
    },
    tasks: {
      hu: [
        'Technológiai és logisztikai áramlási igények felmérése',
        'Területi, belmagassági és terhelési alapkövetelmények rögzítése',
        'Ütemezési és beruházási prioritások meghatározása',
      ],
      en: [
        'Mapping operational workflows and logistics throughput needs',
        'Capturing floor area, clear height, and load baseline criteria',
        'Establishing schedule drivers and project priorities',
      ],
    },
    participants: {
      hu: ['Beruházói projektcsapat', 'Vezető projektmenedzser', 'Koncepcionális építészmérnök'],
      en: ['Client project team', 'Lead Project Manager', 'Lead Concept Architect'],
    },
    deliverables: {
      hu: ['Műszaki igényprogram', 'Kezdeti projekt-alapokmány'],
      en: ['Technical Brief Document', 'Initial Project Charter'],
    },
    relatedServiceIds: ['srv-project-management', 'srv-engineering-design'],
  },
  {
    id: 'phase-02',
    number: '02',
    title: { hu: 'Megvalósíthatósági vizsgálat', en: 'Feasibility Study' },
    summary: {
      hu: 'Telekadottságok, övezeti előírások, közműkapacitások és előzetes műszaki kockázatok elemzése.',
      en: 'Evaluation of site constraints, zoning rules, utility capacities, and early technical risks.',
    },
    tasks: {
      hu: [
        'Beépíthetőségi és közlekedési csatlakozási vizsgálat',
        'Geotechnikai és közmű-infrastruktúra előértékelés',
        'Alternatív elhelyezési és ütemezési opciók összehasonlítása',
      ],
      en: [
        'Site coverage and heavy-vehicle access assessment',
        'Geotechnical and utility capacity preliminary review',
        'Comparison of alternative site layout and phasing options',
      ],
    },
    participants: {
      hu: ['Műszaki igazgató', 'Közmű- és úttervező szakértők', 'Költségtervező mérnök'],
      en: ['Technical Director', 'Civil & Utility Specialists', 'Cost Planning Engineer'],
    },
    deliverables: {
      hu: ['Megvalósíthatósági tanulmány', 'Kockázati és feltételrendszer-mátrix'],
      en: ['Feasibility Assessment Report', 'Constraint & Risk Matrix'],
    },
    relatedServiceIds: ['srv-cost-planning', 'srv-engineering-design'],
  },
  {
    id: 'phase-03',
    number: '03',
    title: { hu: 'Koncepcióalkotás', en: 'Concept Development' },
    summary: {
      hu: 'Az épület tömegének, szerkezeti raszterének és fő műszaki rendszereinek összehangolt kialakítása.',
      en: 'Coordinated shaping of building massing, structural grid, and primary engineering systems.',
    },
    tasks: {
      hu: [
        'Optimális tartószerkezeti raszter és vázrendszer kiválasztása',
        'Funkcionális zónák és épületburok koncepciótervezése',
        'Előzetes gépészeti és energetikai rendszerkoncepció',
      ],
      en: [
        'Selecting optimal structural grid and framing system',
        'Developing functional zoning and envelope concepts',
        'Framing preliminary HVAC and power distribution concepts',
      ],
    },
    participants: {
      hu: ['Építész tervezők', 'Statikus mérnök', 'Gépész- és villamos koncepciótervezők'],
      en: ['Architectural Designers', 'Structural Engineer', 'MEP Concept Leads'],
    },
    deliverables: {
      hu: ['Koncepcionális alaprajzok és metszetek', 'Rendszerválasztási összehasonlítás'],
      en: ['Conceptual Plans & Sections', 'System Selection Comparison'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-industrial-halls'],
  },
  {
    id: 'phase-04',
    number: '04',
    title: { hu: 'Mérnöki tervezés', en: 'Engineering Design' },
    summary: {
      hu: 'Szakági kiviteli tervek és koordinált BIM-modellek kidolgozása az átadás-átvétel nélküli kivitelezhetőséghez.',
      en: 'Developing multidisciplinary execution drawings and coordinated BIM models for buildable clarity.',
    },
    tasks: {
      hu: [
        'Szakági modellek összekapcsolása és ütközésvizsgálat',
        'Csomóponti részletrajzok és szerelési toleranciák kidolgozása',
        'Tervellenőrzés és konszignációs listák véglegesítése',
      ],
      en: [
        'Federating discipline models and running clash checks',
        'Detailing structural connections and installation tolerances',
        'Conducting constructability audits and finalizing schedules',
      ],
    },
    participants: {
      hu: ['BIM-koordinátor', 'Szerkezeti tervezőcsapat', 'Szakági tervezőirodák'],
      en: ['BIM Coordinator', 'Structural Design Team', 'MEP Engineering Disciplines'],
    },
    deliverables: {
      hu: ['Federált BIM-koordinációs modell', 'Kiviteli tervdokumentáció-struktúra'],
      en: ['Federated BIM Coordination Model', 'Execution Drawing Package Structure'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-mep-coordination', 'srv-structural-works'],
  },
  {
    id: 'phase-05',
    number: '05',
    title: { hu: 'Költség- és ütemezési előkészítés', en: 'Cost & Schedule Preparation' },
    summary: {
      hu: 'Tételes mennyiségi bontás, beszerzési csomagok kialakítása és részletes kivitelezési ütemterv rögzítése.',
      en: 'Itemized quantity breakdown, procurement packaging, and detailed baseline construction scheduling.',
    },
    tasks: {
      hu: [
        'Munkanemekre bontott árazatlan költségvetési kiírás összeállítása',
        'Hosszú szállítási határidejű szerkezetek és berendezések ütemezése',
        'Alvállalkozói csomaghatárok és műszaki felelősségi mátrix rögzítése',
      ],
      en: [
        'Compiling trade-by-trade unpriced bills of quantities',
        'Scheduling long-lead structural and plant procurement',
        'Defining trade package boundaries and responsibility matrices',
      ],
    },
    participants: {
      hu: ['Műszaki előkészítő mérnök', 'Költségtervező', 'Beszerzési koordinátor'],
      en: ['Pre-Construction Engineer', 'Cost Planner', 'Procurement Coordinator'],
    },
    deliverables: {
      hu: ['Részletes kivitelezési ütemterv', 'Szakági műszaki csomagkiírások'],
      en: ['Detailed Baseline Schedule', 'Trade Package Technical Scopes'],
    },
    relatedServiceIds: ['srv-cost-planning', 'srv-project-management'],
  },
  {
    id: 'phase-06',
    number: '06',
    title: { hu: 'Kivitelezés', en: 'Construction Execution' },
    summary: {
      hu: 'A helyszíni munkálatok szigorúan ütemezett irányítása az alapozástól a szakági szerelésekig.',
      en: 'Disciplined on-site execution management from earthworks and foundations through MEP commissioning.',
    },
    tasks: {
      hu: [
        'Munkaterület-átvétel, geodéziai kitűzés és felvonulás',
        'Szerkezetépítés, burkolás és szakági nyomvonal-kivitelezés vezetése',
        'Heti előrehaladás-mérés és műszaki kooperációk tartása',
      ],
      en: [
        'Site mobilization, surveying layout, and utility protection',
        'Managing primary structure, envelope, and MEP rough-in works',
        'Weekly progress tracking and site coordination meetings',
      ],
    },
    participants: {
      hu: ['Főépítésvezető', 'Szakági műszaki vezetők', 'Kivitelező szakcsapatok'],
      en: ['Lead Site Manager', 'Discipline Site Supervisors', 'Specialist Trade Teams'],
    },
    deliverables: {
      hu: ['Építési napló és heti előrehaladási riport', 'Helyszíni koordinációs jegyzőkönyvek'],
      en: ['Site Logbook & Weekly Progress Report', 'Field Coordination Minutes'],
    },
    relatedServiceIds: ['srv-general-contracting', 'srv-structural-works', 'srv-building-renovation'],
  },
  {
    id: 'phase-07',
    number: '07',
    title: { hu: 'Ellenőrzés és dokumentáció', en: 'Inspection & Documentation' },
    summary: {
      hu: 'Műszaki megfelelőségi vizsgálatok, rendszertesztek és teljes körű megvalósulási dokumentáció összeállítása.',
      en: 'Technical compliance verifications, systems testing, and compiling complete as-built documentation.',
    },
    tasks: {
      hu: [
        'Szerkezeti és gépészeti funkcionális próbák elvégzése',
        'Előátadási bejárások és hibalisták zárt körű lezárása',
        'Megvalósulási tervdokumentáció és üzemeltetési kézikönyvek rendszerezése',
      ],
      en: [
        'Executing structural checks and MEP functional commissioning',
        'Pre-handover walkthroughs and closed-loop snag resolution',
        'Organizing as-built drawings and O&M manuals',
      ],
    },
    participants: {
      hu: ['Minőségbiztosítási koordinátor', 'Üzembe helyező mérnökök', 'Műszaki ellenőr'],
      en: ['QA Coordinator', 'Commissioning Engineers', 'Technical Inspector'],
    },
    deliverables: {
      hu: ['Üzembe helyezési jegyzőkönyv-csomag', 'Kódolt megvalósulási archívum'],
      en: ['Commissioning Test Dossier', 'Indexed As-Built Archive'],
    },
    relatedServiceIds: ['srv-mep-coordination', 'srv-project-management'],
  },
  {
    id: 'phase-08',
    number: '08',
    title: { hu: 'Átadás', en: 'Handover' },
    summary: {
      hu: 'A kész létesítmény rendezett átadása az üzemeltetői csapat számára, műszaki betanítással.',
      en: 'Structured handover of the completed facility to operations teams with technical orientation.',
    },
    tasks: {
      hu: [
        'Kulcsátadás és épületfelügyeleti rendszerek bemutatása',
        'Üzemeltetői személyzet műszaki tájékoztatása',
        'Garanciális és karbantartási nyilvántartás átadása',
      ],
      en: [
        'Formal handover and BMS / plant systems walkthrough',
        'Technical orientation for facility operations staff',
        'Delivering maintenance schedules and warranty registers',
      ],
    },
    participants: {
      hu: ['Projektmenedzser', 'Megrendelői létesítményüzemeltetés', 'Építésvezető'],
      en: ['Project Manager', 'Client Facility Operations', 'Site Manager'],
    },
    deliverables: {
      hu: ['Átadás-átvételi záródokumentáció', 'Karbantartási ütemterv-struktúra'],
      en: ['Final Handover Certificate Package', 'Preventive Maintenance Framework'],
    },
    relatedServiceIds: ['srv-general-contracting', 'srv-project-management'],
  },
]

export interface SustainabilityPrinciple {
  id: string
  code: string
  title: LocalizedText
  summary: LocalizedText
  approach: LocalizedText
  focusPoints: LocalizedStringArray
}

export const SUSTAINABILITY_PRINCIPLES: SustainabilityPrinciple[] = [
  {
    id: 'sus-materials',
    code: 'SUS-01',
    title: { hu: 'Tudatos anyaghasználat', en: 'Disciplined Material Selection' },
    summary: {
      hu: 'A tartószerkezeti és burkolati anyagok kiválasztásánál az élettartam-tartósság és az optimális szerkezeti kihasználtság az elsődleges szempont.',
      en: 'Prioritizing durability, structural efficiency, and low-maintenance material assemblies over decorative excess.',
    },
    approach: {
      hu: 'A pontos méretezési raszterek és az előregyártott elemek alkalmazása segít minimalizálni a helyszíni túlméretezést és a felesleges anyagveszteséget.',
      en: 'Standardized structural bays and prefabricated components help reduce material over-allocation and on-site offcuts.',
    },
    focusPoints: {
      hu: [
        'Előregyártott elemekkel csökkentett helyszíni szabási hulladék',
        'Hosszú élettartamú, cserélhető homlokzati és tetőrétegek',
      ],
      en: [
        'Reduced on-site cutting waste via prefabricated modules',
        'Long-life, replaceable facade and roof assembly layers',
      ],
    },
  },
  {
    id: 'sus-energy',
    code: 'SUS-02',
    title: { hu: 'Épületek energiahatékonysága', en: 'Building Energy Efficiency' },
    summary: {
      hu: 'A passzív épületburok-kialakítás és a zónásított épületgépészet összehangolása a kiegyensúlyozott üzemeltetési igények érdekében.',
      en: 'Aligning high-integrity thermal envelopes with zoned MEP systems to support balanced operational demand.',
    },
    approach: {
      hu: 'A hőhídmentes csomópontok, a természetes bevilágítási sávok és a szabályozható légtechnikai zónák tervezési alapelvként jelennek meg.',
      en: 'Thermal-break detailing, daylighting strips, and demand-zoned ventilation form baseline engineering principles.',
    },
    focusPoints: {
      hu: [
        'Zónásított világítási és fűtési-hűtési szabályozás',
        'Épületburok légzáróságának korai tervezési ellenőrzése',
      ],
      en: [
        'Zone-based lighting and thermal control architecture',
        'Early design review of envelope thermal continuity',
      ],
    },
  },
  {
    id: 'sus-lifecycle',
    code: 'SUS-03',
    title: { hu: 'Életciklus-szemlélet', en: 'Lifecycle Perspective' },
    summary: {
      hu: 'A beruházás műszaki értékelése nem ér véget az átadással: a szerkezeti alakíthatóság a későbbi funkcióváltásokat is támogatja.',
      en: 'Engineering value extends beyond handover through adaptable structural grids designed for future operational shifts.',
    },
    approach: {
      hu: 'A tiszta fesztávolságok és a hozzáférhető gépészeti nyomvonalak lehetővé teszik a belső tér későbbi átszervezését nagyobb bontás nélkül.',
      en: 'Clear-span framing and accessible service corridors allow interior reconfiguration without destructive structural work.',
    },
    focusPoints: {
      hu: [
        'Rugalmasan átrendezhető belső válaszfal- és gépészeti zónák',
        'Bővíthető alapinfrastruktúra a jövőbeli kapacitásokhoz',
      ],
      en: [
        'Reconfigurable interior partition and service zones',
        'Expandable utility backbone for future capacity growth',
      ],
    },
  },
  {
    id: 'sus-waste',
    code: 'SUS-04',
    title: { hu: 'Hulladékcsökkentés az építkezésen', en: 'Site Waste Reduction' },
    summary: {
      hu: 'Előre tervezett anyagrendelési mennyiségekkel és szelektív építési logisztikával mérsékeljük a munkaterületi többlethulladékot.',
      en: 'Accurate BIM quantity takeoffs and segregated site staging reduce avoidable construction waste.',
    },
    approach: {
      hu: 'A digitális konszignáció és a szabványosított méretrend megelőzi a hibás rendeléseket és az ismételt bontásból adódó selejtet.',
      en: 'Digital material schedules and standardized dimensions prevent over-ordering and rework-driven demolition.',
    },
    focusPoints: {
      hu: [
        'BIM-ből kinyert pontosabb anyagkonszignáció',
        'Szelektív munkaterületi hulladékgyűjtési zónák',
      ],
      en: [
        'BIM-derived material takeoffs reducing over-procurement',
        'Segregated on-site material recovery staging',
      ],
    },
  },
  {
    id: 'sus-retrofit',
    code: 'SUS-05',
    title: { hu: 'Meglévő épületek korszerűsítése', en: 'Existing Asset Modernization' },
    summary: {
      hu: 'A meglévő szerkezetek megtartása és műszaki megújítása sok esetben racionálisabb alternatíva a teljes bontásnál.',
      en: 'Retaining and upgrading existing primary structures often provides a disciplined alternative to full demolition.',
    },
    approach: {
      hu: 'Állapotfelméréssel és célzott szerkezeti megerősítéssel az egykori ipari vagy irodai épületek új üzemi életciklust kaphatnak.',
      en: 'Through structural condition audits and targeted reinforcement, legacy buildings can enter a new operational lifecycle.',
    },
    focusPoints: {
      hu: [
        'Meglévő alapozások és főpillérek újrahasznosítása',
        'Homlokzati és gépészeti rétegek korszerűsítése',
      ],
      en: [
        'Reuse of sound existing foundations and primary frames',
        'Modernization of building envelopes and mechanical plants',
      ],
    },
  },
  {
    id: 'sus-maintainability',
    code: 'SUS-06',
    title: { hu: 'Karbantarthatóság és üzemeltethetőség', en: 'Maintainability & Serviceability' },
    summary: {
      hu: 'A gépészeti terek, kezelőjárdák és szerelvények tervezésekor az egyszerű ellenőrizhetőség és hozzáférés kiemelt követelmény.',
      en: 'Plant rooms, service catwalks, and distribution risers are arranged for safe inspection and straightforward upkeep.',
    },
    approach: {
      hu: 'A jól dokumentált, azonosítókkal ellátott rendszerek lerövidítik a hibaelhárítási és karbantartási ciklusokat.',
      en: 'Clearly tagged systems and structured handover records streamline routine preventive maintenance.',
    },
    focusPoints: {
      hu: [
        'Elválasztott szervizfolyosók és karbantartási zónák',
        'Átlátható rendszerazonosítás a megvalósulási dokumentációban',
      ],
      en: [
        'Dedicated service corridors and maintenance clearances',
        'Consistent asset tagging in as-built handover packages',
      ],
    },
  },
  {
    id: 'sus-optimization',
    code: 'SUS-07',
    title: { hu: 'Építési folyamatok optimalizálása', en: 'Construction Process Optimization' },
    summary: {
      hu: 'A szállítások ütemezése, a munkaterületi közlekedés és az ütközésmentes tervezés csökkenti a felesleges helyszíni mozgásokat.',
      en: 'Just-in-time deliveries, organized site traffic, and clash-free plans cut redundant site operations.',
    },
    approach: {
      hu: 'A logisztikai és kivitelezési terv összehangolásával csökkennek az üresjáratok és az utólagos átalakítások.',
      en: 'Synchronizing logistics planning with trade sequencing limits idle time and rework.',
    },
    focusPoints: {
      hu: [
        'Zónásított szállítási és daruzási időablakok',
        'Digitális tervellenőrzés a helyszíni hibák megelőzésére',
      ],
      en: [
        'Zoned delivery and crane-time scheduling',
        'Digital drawing verification prior to field execution',
      ],
    },
  },
]
