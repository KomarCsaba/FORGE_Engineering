/**
 * Mintaállás-lehetőségek a karrieroldal demonstrációjához.
 * Kizárólag fiktív bemutató szerepkörök; valódi álláspályázat vagy személyesadat-beküldés nem történik.
 */

import type { CareerPosition } from '~/types/domain'

export const CAREER_POSITIONS: CareerPosition[] = [
  {
    id: 'car-01',
    code: 'ROLE-01',
    slug: 'junior-civil-engineer',
    title: { hu: 'Junior építőmérnök (Mintaállás)', en: 'Junior Civil Engineer (Sample Role)' },
    department: { hu: 'Szerkezetépítés', en: 'Structural Engineering' },
    departmentId: 'engineering',
    location: { hu: 'Budapest – Demo Központ', en: 'Budapest – Demo HQ' },
    employmentType: { hu: 'Teljes munkaidő (Demonstráció)', en: 'Full-time (Demonstration)' },
    experienceLevel: { hu: 'Pályakezdő / 1–2 év', en: 'Entry / 1–2 years' },
    summary: {
      hu: 'Műszaki előkészítési és szerkezetépítési feladatok támogatása ipari és logisztikai projektek mintafolyamataiban.',
      en: 'Supporting technical preparation and structural execution workflows across demonstration industrial and logistics projects.',
    },
    responsibilities: {
      hu: [
        'Kiviteli tervcsomagok mennyiségi és geometriai ellenőrzésének támogatása',
        'Részvétel helyszíni geodéziai kitűzési és szerkezeti bejárásokon',
        'Műszaki egyeztetések és ellenőrzési jegyzőkönyvek dokumentálása',
      ],
      en: [
        'Assisting with quantity takeoffs and dimensional checks on execution drawings',
        'Participating in site survey verifications and structural inspections',
        'Documenting technical coordination minutes and QA inspection logs',
      ],
    },
    requirements: {
      hu: [
        'Építőmérnöki vagy szerkezetépítő szakirányú felsőfokú tanulmányok',
        'Műszaki rajzolvasási készség és CAD/BIM alapismeretek',
        'Strukturált, precíz dokumentációs szemlélet',
      ],
      en: [
        'Degree or final-year studies in Civil or Structural Engineering',
        'Confident drawing literacy and foundational CAD/BIM familiarity',
        'Structured, precision-oriented documentation mindset',
      ],
    },
    offers: {
      hu: [
        'Strukturált mentorálási koncepció tapasztalt műszaki vezetők mellett',
        'Betekintés komplex, többfázisú ipari beruházások munkafolyamataiba',
      ],
      en: [
        'Structured mentorship concept alongside senior engineering leads',
        'Exposure to complex, multi-phase industrial project delivery workflows',
      ],
    },
    relatedServiceIds: ['srv-structural-works', 'srv-industrial-halls'],
  },
  {
    id: 'car-02',
    code: 'ROLE-02',
    slug: 'project-manager',
    title: { hu: 'Projektmenedzser (Mintaállás)', en: 'Project Manager (Sample Role)' },
    department: { hu: 'Projektmenedzsment', en: 'Project Management' },
    departmentId: 'management',
    location: { hu: 'Budapest / Országos (Demo)', en: 'Budapest / Regional (Demo)' },
    employmentType: { hu: 'Teljes munkaidő (Demonstráció)', en: 'Full-time (Demonstration)' },
    experienceLevel: { hu: 'Tapasztalt', en: 'Senior / Experienced' },
    summary: {
      hu: 'Komplex ipari és kereskedelmi beruházások ütemezési, költségkontroll- és szakági koordinációs irányítása.',
      en: 'Leading schedule governance, cost baseline tracking, and multidisciplinary alignment for complex commercial and industrial builds.',
    },
    responsibilities: {
      hu: [
        'Mester-ütemtervek, mérföldkövek és kritikus utak folyamatos vezetése',
        'Tervezői és kivitelezői szakági fórumok irányítása',
        'Beruházói riporting és kockázati regiszter karbantartása',
      ],
      en: [
        'Managing master project schedules, milestones, and critical paths',
        'Chairing multidisciplinary design and construction coordination forums',
        'Delivering executive reporting and maintaining active risk registers',
      ],
    },
    requirements: {
      hu: [
        'Műszaki vagy építőipari projektmenedzsment-háttér',
        'Ütemezési módszertanok és szerződéses csomagstruktúrák ismerete',
        'Határozott B2B kommunikáció magyar és angol nyelven',
      ],
      en: [
        'Background in engineering or capital construction project management',
        'Fluency in scheduling methodologies and trade package structures',
        'Clear B2B communication in Hungarian and English',
      ],
    },
    offers: {
      hu: [
        'Átlátható digitális projektirányítási eszközrendszer',
        'Önálló döntési felelősségi kör a projekt-életciklus teljes ívén',
      ],
      en: [
        'Transparent digital project governance toolset',
        'End-to-end decision ownership across the project lifecycle',
      ],
    },
    relatedServiceIds: ['srv-project-management', 'srv-general-contracting'],
  },
  {
    id: 'car-03',
    code: 'ROLE-03',
    slug: 'bim-modeler',
    title: { hu: 'BIM-modellező és koordinátor (Mintaállás)', en: 'BIM Modeler & Coordinator (Sample Role)' },
    department: { hu: 'Digitális mérnökség', en: 'Digital Engineering' },
    departmentId: 'bim',
    location: { hu: 'Budapest / Hibrid (Demo)', en: 'Budapest / Hybrid (Demo)' },
    employmentType: { hu: 'Teljes munkaidő (Demonstráció)', en: 'Full-time (Demonstration)' },
    experienceLevel: { hu: 'Középszint', en: 'Mid-level' },
    summary: {
      hu: 'Federált épületinformációs modellek kezelése, szakági ütközésvizsgálatok és mennyiségi kivonatok készítése.',
      en: 'Managing federated BIM models, running discipline clash audits, and extracting structured quantity schedules.',
    },
    responsibilities: {
      hu: [
        'Építészeti, statikai és gépészeti IFC-modellek összeépítése és ellenőrzése',
        'Ütközési riportok készítése és a tervezőkkel való lezárás követése',
        'Modellalapú mennyiségkinyerési sablonok karbantartása',
      ],
      en: [
        'Federating and auditing architectural, structural, and MEP IFC models',
        'Generating clash-resolution reports and tracking design closures',
        'Maintaining model-linked quantity takeoff templates',
      ],
    },
    requirements: {
      hu: [
        'BIM-koordinációs és 3D modellezési tapasztalat',
        'Nyílt BIM (IFC) és közös adatkörnyezeti munkafolyamatok ismerete',
        'Rendszerszintű gondolkodás a szakági csatlakozások terén',
      ],
      en: [
        'Practical experience with 3D BIM authoring and coordination tools',
        'Knowledge of openBIM (IFC) and Common Data Environment workflows',
        'Systems-oriented approach to interdisciplinary building interfaces',
      ],
    },
    offers: {
      hu: [
        'Egységes BIM-szabványrendszeren alapuló fejlesztési munka',
        'Szoros együttműködés a helyszíni kivitelező csapatokkal',
      ],
      en: [
        'Work built on standardized openBIM execution frameworks',
        'Direct feedback loop with field execution teams',
      ],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-mep-coordination'],
  },
  {
    id: 'car-04',
    code: 'ROLE-04',
    slug: 'preconstruction-engineer',
    title: { hu: 'Műszaki előkészítő mérnök (Mintaállás)', en: 'Pre-Construction Engineer (Sample Role)' },
    department: { hu: 'Előkészítés és költségtervezés', en: 'Pre-Construction & Cost' },
    departmentId: 'engineering',
    location: { hu: 'Budapest – Demo Központ', en: 'Budapest – Demo HQ' },
    employmentType: { hu: 'Teljes munkaidő (Demonstráció)', en: 'Full-time (Demonstration)' },
    experienceLevel: { hu: 'Középszint / Tapasztalt', en: 'Mid / Senior' },
    summary: {
      hu: 'Tendercsomagok, mennyiségi kiírások és kivitelezési alternatívák műszaki előkészítése.',
      en: 'Technical preparation of tender packages, itemized quantity schedules, and constructability alternatives.',
    },
    responsibilities: {
      hu: [
        'Kiviteli tervek tételes átvizsgálása és hiányosságok feltárása',
        'Munkanemi költségvetési kiírások és műszaki csomaghatárok összeállítása',
        'Alvállalkozói ajánlatok műszaki összehasonlító elemzése',
      ],
      en: [
        'Auditing execution drawing packages for scope completeness',
        'Preparing trade-segmented BOQs and package responsibility scopes',
        'Running technical leveling analyses across trade submissions',
      ],
    },
    requirements: {
      hu: [
        'Építőmérnöki vagy építészmérnöki végzettség',
        'Költségtervezési és előkészítési szoftverek magabiztos használata',
        'Analitikus gondolkodás és részletorientált ellenőrzési rutin',
      ],
      en: [
        'Degree in Civil Engineering or Architecture',
        'Proficiency in cost estimation and quantity-takeoff tools',
        'Analytical rigor and detail-oriented verification habits',
      ],
    },
    offers: {
      hu: [
        'Kulcsszerep a beruházások indulási minőségének meghatározásában',
        'Folyamatos szakmai kapcsolat a tervezési és kivitelezési ágakkal',
      ],
      en: [
        'Key influence over project launch quality and scope clarity',
        'Direct collaboration across design and field execution teams',
      ],
    },
    relatedServiceIds: ['srv-cost-planning', 'srv-general-contracting'],
  },
  {
    id: 'car-05',
    code: 'ROLE-05',
    slug: 'site-manager',
    title: { hu: 'Építésvezető (Mintaállás)', en: 'Site Manager (Sample Role)' },
    department: { hu: 'Helyszíni kivitelezés', en: 'Site Operations' },
    departmentId: 'site',
    location: { hu: 'Helyszíni projektek (Demo)', en: 'Project Sites (Demo)' },
    employmentType: { hu: 'Teljes munkaidő (Demonstráció)', en: 'Full-time (Demonstration)' },
    experienceLevel: { hu: 'Tapasztalt', en: 'Experienced' },
    summary: {
      hu: 'Helyszíni munkafolyamatok, szakági sorrendek, munkaterületi logisztika és minőség-ellenőrzések vezetése.',
      en: 'Directing on-site operations, trade sequencing, yard logistics, and hold-point quality checks.',
    },
    responsibilities: {
      hu: [
        'Napi helyszíni kivitelezés és munkaterületi logisztika koordinálása',
        'Alvállalkozók műszaki irányítása és átvételi pontok dokumentálása',
        'Rendszeres kooperációs jegyzőkönyvek és előrehaladási adatok rögzítése',
      ],
      en: [
        'Directing daily field construction and site logistics flows',
        'Supervising trade crews and documenting inspection hold points',
        'Recording coordination minutes and weekly physical progress',
      ],
    },
    requirements: {
      hu: [
        'Ipari vagy kereskedelmi kivitelezésben szerzett helyszíni rutin',
        'Határozott műszaki problémamegoldó és szervezőkészség',
        'Digitális építési napló és tervkezelő rendszerek ismerete',
      ],
      en: [
        'Hands-on field track record in industrial or commercial builds',
        'Decisive technical problem-solving and crew organization skills',
        'Familiarity with digital site logbooks and field drawing tools',
      ],
    },
    offers: {
      hu: [
        'Jól strukturált műszaki háttértámogatás a központi előkészítő csapattól',
        'Változatos ipari és szerkezetépítési projekthelyszínek',
      ],
      en: [
        'Strong technical backup from central pre-construction and BIM teams',
        'Diverse industrial and structural construction project environments',
      ],
    },
    relatedServiceIds: ['srv-general-contracting', 'srv-structural-works'],
  },
  {
    id: 'car-06',
    code: 'ROLE-06',
    slug: 'engineering-intern',
    title: { hu: 'Mérnök gyakornok (Mintaállás)', en: 'Engineering Intern (Sample Role)' },
    department: { hu: 'Műszaki támogatás', en: 'Engineering Support' },
    departmentId: 'engineering',
    location: { hu: 'Budapest – Demo Központ', en: 'Budapest – Demo HQ' },
    employmentType: { hu: 'Részmunkaidő / Gyakornoki (Demo)', en: 'Part-time / Internship (Demo)' },
    experienceLevel: { hu: 'Egyetemi hallgató', en: 'University Student' },
    summary: {
      hu: 'Egyetemi tanulmányok melletti gyakorlati betekintés a digitális tervezésbe, ütemezésbe és műszaki dokumentálásba.',
      en: 'Practical exposure alongside university studies to digital engineering coordination, scheduling, and technical documentation.',
    },
    responsibilities: {
      hu: [
        'Tervnyilvántartások, konszignációk és műszaki adatlapok frissítése',
        'Részvétel BIM-bejárásokon és előkészítő megbeszéléseken',
        'Dokumentációs csomagok rendszerezése vezető mérnökök felügyeletével',
      ],
      en: [
        'Updating drawing registers, schedules, and technical datasheets',
        'Attending BIM review sessions and pre-construction briefings',
        'Organizing handover documentation under senior engineer guidance',
      ],
    },
    requirements: {
      hu: [
        'Folyamatban lévő építő-, építész- vagy gépészmérnöki tanulmányok',
        'Nyitottság a digitális műszaki eszközök iránt',
        'Pontos, megbízható munkavégzés',
      ],
      en: [
        'Active studies in Civil, Architectural, or Mechanical Engineering',
        'Interest in digital construction and BIM workflows',
        'Dependable, detail-conscious work ethic',
      ],
    },
    offers: {
      hu: [
        'Egyetemi órarendhez igazítható, rugalmas demonstrációs program',
        'Valós mérnöki szemléletmód elsajátítása strukturált csapatban',
      ],
      en: [
        'Flexible schedule adaptable to university coursework',
        'Practical engineering exposure within a disciplined team',
      ],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-project-management'],
  },
]
