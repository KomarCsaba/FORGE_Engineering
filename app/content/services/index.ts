/**
 * A FORGE Engineering nyolc fő szolgáltatási területe részletes műszaki,
 * alkalmazási és folyamatleírásokkal, két nyelven (HU/EN).
 */

import type { Service } from '~/types/domain'

export const SERVICES: Service[] = [
  {
    id: 'srv-general-contracting',
    code: 'SRV-01',
    slug: 'general-contracting',
    title: { hu: 'Generálkivitelezés', en: 'General Contracting' },
    shortTitle: { hu: 'Generálkivitelezés', en: 'General Contracting' },
    summary: {
      hu: 'Összetett ipari, kereskedelmi és irodai beruházások teljes körű, egykézből irányított helyszíni megvalósítása.',
      en: 'Single-point, turnkey construction delivery for complex industrial, commercial, and office developments.',
    },
    problemStatement: {
      hu: 'Nagy értékű beruházásoknál a széttöredezett alvállalkozói struktúra gyakran felelősségi résekhez, ütemezési csúszásokhoz és költségnövekedéshez vezet. A generálkivitelezési modell egységes műszaki és ütemezési irányítás alá vonja a teljes helyszíni végrehajtást.',
      en: 'In capital-intensive builds, fragmented trade contracts create interface gaps, schedule drift, and cost escalation. Our general contracting framework places all site execution under unified technical and schedule governance.',
    },
    description: {
      hu: 'A földmunkától és mélyalapozástól kezdve a tartószerkezeti építésen, homlokzatburkoláson és szakági szereléseken át egészen a műszaki üzembe helyezésig koordináljuk a teljes kivitelezési láncot.',
      en: 'From earthworks and foundations through structural framing, building envelope, MEP trades, and commissioning, we direct the complete delivery sequence with structured quality gates.',
    },
    image: {
      id: 'srv-img-01',
      src: '/images/hero/forge-hero-steel.jpg',
      alt: {
        hu: 'Acélszerkezetes ipari csarnok kivitelezése daruval',
        en: 'Steel-framed industrial hall construction with tower crane',
      },
      caption: {
        hu: 'Szervezett generálkivitelezési munkaterület',
        en: 'Structured general contracting site operations',
      },
      category: 'construction',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Munkaterület-szervezés, felvonulás és kivitelezési logisztika irányítása',
        'Szakági alvállalkozói csomagok műszaki és ütemezési összehangolása',
        'Minőségbiztosítási ellenőrzési pontok és dokumentált átvételek vezetése',
        'Költségkontroll és változáskezelési adminisztráció fenntartása',
        'Üzembe helyezés és megvalósulási dokumentáció összeállítása',
      ],
      en: [
        'Site mobilization, staging, and heavy-logistics coordination',
        'Technical and schedule alignment across all trade packages',
        'Quality hold-point inspections and documented trade sign-offs',
        'Cost baseline tracking and structured variation governance',
        'Systems commissioning and structured as-built handover',
      ],
    },
    applicationAreas: {
      hu: ['Logisztikai központok', 'Gyártóüzemek', 'Irodakomplexumok', 'Kereskedelmi létesítmények'],
      en: ['Logistics Hubs', 'Manufacturing Plants', 'Office Campuses', 'Commercial Centers'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Tervfelülvizsgálat és előkészítés', en: 'Drawing Audit & Mobilization' },
        description: {
          hu: 'Kiviteli tervek konzisztencia-ellenőrzése, felvonulási terv és beszerzési ütemterv rögzítése.',
          en: 'Constructability review of execution drawings, site staging layout, and procurement schedule.',
        },
      },
      {
        step: '02',
        title: { hu: 'Alépítmény és vázszerkezet', en: 'Substructure & Primary Frame' },
        description: {
          hu: 'Alapozások, közműgerincek és elsődleges tartószerkezeti elemek szigorú geodéziai tűréssel történő építése.',
          en: 'Foundations, main utility trenches, and primary structural framing built to tight survey tolerances.',
        },
      },
      {
        step: '03',
        title: { hu: 'Burok és szakági rendszerek', en: 'Envelope & MEP Integration' },
        description: {
          hu: 'Párhuzamos zónásított kivitelezés az épületburok és a gépészeti-villamos főhálózatok között.',
          en: 'Parallel zoned execution coordinating facade closure with mechanical and electrical rough-ins.',
        },
      },
      {
        step: '04',
        title: { hu: 'Komplex tesztelés és átadás', en: 'Commissioning & Handover' },
        description: {
          hu: 'Rendszerpróbák, hiánypótlásmentes előátvétel és rendezett üzemeltetői átadás.',
          en: 'Integrated functional testing, closed-loop punch resolution, and operations handover.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-precon', 'comp-scheduling', 'comp-mep'],
    relatedServiceIds: ['srv-industrial-halls', 'srv-project-management', 'srv-structural-works'],
    faqs: [
      {
        id: 'gc-faq-1',
        question: {
          hu: 'Milyen tervezési fázistól érdemes bevonni a generálkivitelezőt?',
          en: 'At which project stage is it most effective to engage a general contractor?',
        },
        answer: {
          hu: 'Ideális esetben már az előkészítési vagy kiviteli tervezési fázisban, így a csomópontok, a technológiai sorrendek és a hosszú átfutású beszerzések időben optimalizálhatók.',
          en: 'Ideally during pre-construction or execution design, enabling early constructability checks, sequencing optimization, and timely long-lead procurement.',
        },
      },
      {
        id: 'gc-faq-2',
        question: {
          hu: 'Hogyan kezelik az üzemelő létesítmény melletti kivitelezést?',
          en: 'How is construction managed adjacent to an active facility?',
        },
        answer: {
          hu: 'Elválasztott szállítási útvonalakkal, fázisolt munkaterületi zónákkal és az üzemi rendhez igazított közműátkötési ablakokkal.',
          en: 'Through segregated logistics routes, phased work-zone barriers, and utility tie-in windows aligned with facility operations.',
        },
      },
      {
        id: 'gc-faq-3',
        question: {
          hu: 'A feltüntetett szolgáltatás valós kivitelezési ajánlatot jelent?',
          en: 'Does this service page represent a live contracting offer?',
        },
        answer: {
          hu: 'Nem. A FORGE Engineering fiktív portfóliókoncepció, az itt szereplő műszaki leírások demonstrációs célokat szolgálnak.',
          en: 'No. FORGE Engineering is a fictional portfolio concept; all technical descriptions serve demonstration purposes only.',
        },
      },
    ],
  },
  {
    id: 'srv-industrial-halls',
    code: 'SRV-02',
    slug: 'industrial-halls',
    title: { hu: 'Ipari csarnoképítés', en: 'Industrial Hall Construction' },
    shortTitle: { hu: 'Ipari csarnoképítés', en: 'Industrial Halls' },
    summary: {
      hu: 'Nagy fesztávolságú gyártó-, raktározási és logisztikai csarnokok technológiaorientált megvalósítása.',
      en: 'Technology-driven delivery of long-span manufacturing, warehousing, and logistics halls.',
    },
    problemStatement: {
      hu: 'Az ipari csarnokoknál a hasznos belmagasság, a padlósík-pontosság, a daruterhek és a gyors ütemezés egyszerre jelentenek szoros műszaki peremfeltételt. Ezeket integrált szerkezeti és logisztikai koncepcióval kezeljük.',
      en: 'Industrial halls impose strict simultaneous constraints on clear height, slab flatness, crane loads, and rapid delivery. We address them through integrated structural and logistics engineering.',
    },
    description: {
      hu: 'Előregyártott vasbeton és acél rácsostartós rendszerek kombinálásával olyan racionális raszterű csarnoktereket tervezünk és építünk, amelyek hosszú távon is rugalmasan szolgálják a gyártási vagy raktározási technológiát.',
      en: 'Combining precast concrete frames with long-span steel trusses, we deliver rational column grids that adapt cleanly to evolving production lines and high-bay racking.',
    },
    image: {
      id: 'srv-img-02',
      src: '/images/projects/atlas-industrial-cover.jpg',
      alt: {
        hu: 'Modern ipari gyártócsarnok külső nézete',
        en: 'Modern industrial manufacturing hall exterior',
      },
      caption: {
        hu: 'Ipari csarnoképítési koncepció',
        en: 'Industrial hall structural concept',
      },
      category: 'exterior',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Nagy teherbírású ipari padlólemezek és gépalapok előkészítése',
        'Rácsostartós tetőszerkezetek és híddaru-pályák koordinációja',
        'Dokkolókapuk, szekcionált ipari nyílászárók és udvari burkolatok kialakítása',
        'Beépített iroda- és szociális fejépületek integrálása',
        'Ipari tűzvédelmi és füstelvezetési szakágak összehangolása',
      ],
      en: [
        'Heavy-load industrial floor slabs and machine foundation prep',
        'Roof truss framing and overhead bridge crane runway integration',
        'Dock leveler bays, sectional industrial doors, and heavy aprons',
        'Integration of attached office and welfare headhouse blocks',
        'Coordination of industrial fire suppression and smoke venting',
      ],
    },
    applicationAreas: {
      hu: ['Logisztikai elosztóközpontok', 'Gyártóüzemek', 'Összeszerelő csarnokok', 'Műszaki raktárbázisok'],
      en: ['Distribution Centers', 'Manufacturing Plants', 'Assembly Halls', 'Technical Storage Depots'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Technológiai raszterezés', en: 'Operational Grid Definition' },
        description: {
          hu: 'A tárolási, daruzási vagy gyártósori igények lefordítása tartószerkezeti pillérkiosztásra.',
          en: 'Translating racking, crane, and production workflows into optimal column grid geometry.',
        },
      },
      {
        step: '02',
        title: { hu: 'Alaptest és ipari aljzat', en: 'Foundations & High-Load Slab' },
        description: {
          hu: 'Pontalapok, közműhálózatok és síkpontos ipari padló kivitelezésének összehangolása.',
          en: 'Coordinating footing layouts, below-slab services, and precision-finished industrial slabs.',
        },
      },
      {
        step: '03',
        title: { hu: 'Váz- és tetőburok szerelés', en: 'Frame & Envelope Erection' },
        description: {
          hu: 'Gyors ütemű előregyártott vagy acélszerkezeti szerelés, burkolat- és bevilágító-építéssel.',
          en: 'Rapid erection of precast/steel framing followed by cladding and skylight installation.',
        },
      },
      {
        step: '04',
        title: { hu: 'Technológiai átadás', en: 'Operational Readiness Handover' },
        description: {
          hu: 'Külső kamionudvarok, tűzvédelmi rendszerek és gépészeti zónák komplex átadása.',
          en: 'Turnkey handover covering external freight yards, fire systems, and plant zones.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-structural', 'comp-design', 'comp-precon'],
    relatedServiceIds: ['srv-general-contracting', 'srv-structural-works', 'srv-mep-coordination'],
    faqs: [
      {
        id: 'ih-faq-1',
        question: {
          hu: 'Mikor előnyös a hibrid előregyártott vasbeton és acél tetőszerkezet?',
          en: 'When is a hybrid precast concrete and steel roof structure advantageous?',
        },
        answer: {
          hu: 'Nagy fesztávolságú és nagy belmagasságú csarnokoknál a vasbeton pillérek kiváló tűzállósága és merevsége jól párosítható a könnyű, nagy áthidalású acél rácsostartókkal.',
          en: 'For wide-span, high-bay facilities, concrete columns offer inherent stiffness and fire resilience while steel roof trusses span long bays with lower dead weight.',
        },
      },
      {
        id: 'ih-faq-2',
        question: {
          hu: 'Kezelhetők-e speciális gépalapok a csarnokon belül?',
          en: 'Can specialized equipment foundations be integrated inside the hall?',
        },
        answer: {
          hu: 'Igen, a gépalapozási zónák dilatációs elválasztását és közmű-csatlakozásait már az alapozási fázisban elkülönítjük az általános padlólemeztől.',
          en: 'Yes, isolated equipment pits and vibration-separated pads are engineered alongside utility sleeves during initial substructure works.',
        },
      },
      {
        id: 'ih-faq-3',
        question: {
          hu: 'Hogyan kapcsolódik az irodai fejépület a csarnokhoz?',
          en: 'How is the office headhouse integrated with the industrial hall?',
        },
        answer: {
          hu: 'Tűzgátló elválasztással, közös vagy független gépészeti zónákkal és eltérő homlokzati rétegrenddel, egy egységes építészeti koncepcióban.',
          en: 'Via fire-rated separation walls, dedicated or linked MEP plants, and coordinated architectural facade transitions.',
        },
      },
    ],
  },
  {
    id: 'srv-structural-works',
    code: 'SRV-03',
    slug: 'structural-engineering',
    title: { hu: 'Szerkezetépítés', en: 'Structural Construction' },
    shortTitle: { hu: 'Szerkezetépítés', en: 'Structural Works' },
    summary: {
      hu: 'Monolit vasbeton, előregyártott elemek és acél tartószerkezetek méretpontos kivitelezése.',
      en: 'Precision execution of cast-in-place concrete, precast elements, and heavy structural steel frames.',
    },
    problemStatement: {
      hu: 'A tartószerkezet pontatlansága minden későbbi szakág munkáját nehezíti a homlokzatoktól a belső gépészetig. Szigorú geodéziai kontrollal és előre egyeztetett csomópontokkal biztosítjuk a vázszerkezet stabilitását.',
      en: 'Tolerances missed during structural construction cascade into facade, glazing, and MEP conflicts. We enforce tight survey verification and pre-coordinated connection details.',
    },
    description: {
      hu: 'Komplex alapozási munkákat, többszintes vasbeton vázakat, előregyártott elem-elhelyezést és acélszerkezeti szereléseket végzünk ipari és kereskedelmi léptékben.',
      en: 'We deliver deep and shallow foundations, multi-story concrete cores and slabs, precast erection, and structural steel assembly across industrial and commercial scales.',
    },
    image: {
      id: 'srv-img-03',
      src: '/images/projects/construction-steel-erection.jpg',
      alt: {
        hu: 'Nagy fesztávú acélszerkezet és előregyártott vasbeton pillérek szerelése',
        en: 'Long-span structural steel truss erection on precast concrete columns',
      },
      caption: {
        hu: 'Precíziós szerkezetépítési geometria',
        en: 'Precision structural frame geometry',
      },
      category: 'structure',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Alaptestek, cölöpösszefogó gerendák és mélygarázs-alépítmények építése',
        'Monolit vasbeton födémek, falak és merevítő magok zsaluzása és betonozása',
        'Előregyártott vasbeton pillérek és tartók daruzási szerelése',
        'Acél rácsostartók, csomólemezek és másodlagos acélvázak szerelése',
        'Beépített rögzítősínek és gépészeti áttörések méretellenőrzése',
      ],
      en: [
        'Footings, pile caps, and watertight basement substructures',
        'Formwork, reinforcement, and placement of cast-in-place frames and cores',
        'Crane erection of precast concrete columns and long-span beams',
        'Assembly of structural steel trusses, bracing, and secondary frames',
        'Dimensional inspection of cast-in embeds and MEP blockouts',
      ],
    },
    applicationAreas: {
      hu: ['Többszintes irodaházak', 'Lakóépület-vázak', 'Ipari csarnokok', 'Mélyépítési alépítmények'],
      en: ['Multi-Story Offices', 'Residential Cores & Frames', 'Industrial Bays', 'Substructure Works'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Geodéziai és tervellenőrzés', en: 'Survey & Shop Drawing Review' },
        description: {
          hu: 'Gyártmánytervek, acél csomópontok és bebetonozott szerelvények ütközésmentesítése.',
          en: 'Verifying shop drawings, steel gusset plates, and cast-in embeds prior to fabrication.',
        },
      },
      {
        step: '02',
        title: { hu: 'Alépítmény és alapozás', en: 'Substructure & Foundations' },
        description: {
          hu: 'Teherhordó alapok, pincefalak és közműáttörések kivitelezése.',
          en: 'Executing load-bearing foundations, retaining walls, and sleeved penetrations.',
        },
      },
      {
        step: '03',
        title: { hu: 'Függőleges és vízszintes váz', en: 'Vertical & Horizontal Framing' },
        description: {
          hu: 'Ütemezett zsaluzási ciklusok vagy előregyártott elemszerelés.',
          en: 'Cycled formwork pours or crane-sequenced precast and steel assembly.',
        },
      },
      {
        step: '04',
        title: { hu: 'Szerkezeti átadás', en: 'Structural Sign-Off' },
        description: {
          hu: 'Tűréshatár-mérések és szerkezeti készre jelentés a követő szakágaknak.',
          en: 'As-built tolerance verification prior to facade and MEP follow-on trades.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-structural', 'comp-qa', 'comp-bim'],
    relatedServiceIds: ['srv-industrial-halls', 'srv-general-contracting', 'srv-engineering-design'],
    faqs: [
      {
        id: 'sw-faq-1',
        question: {
          hu: 'Hogyan ellenőrzik az előregyártott és monolit elemek illeszkedését?',
          en: 'How is alignment verified between precast and cast-in-place elements?',
        },
        answer: {
          hu: 'Minden csatlakozási csomópontot digitális 3D koordináták alapján tűzünk ki és mérünk vissza az elemek elhelyezése előtt és után.',
          en: 'Every interface node is laid out from coordinated 3D control points and surveyed both before and after element placement.',
        },
      },
      {
        id: 'sw-faq-2',
        question: {
          hu: 'Támogatják-e a szerkezeti átalakítást meglévő épületekben?',
          en: 'Do you handle structural alterations inside existing buildings?',
        },
        answer: {
          hu: 'Igen, az épületfelújítási projektekben ideiglenes alátámasztási és megerősítési ütemtervek mentén kezeljük a szerkezeti beavatkozásokat.',
          en: 'Yes, within retrofit projects we execute targeted strengthening and openings using phased temporary shoring plans.',
        },
      },
      {
        id: 'sw-faq-3',
        question: {
          hu: 'Tartalmaz-e az oldal statikai méretezési számításokat?',
          en: 'Does this showcase provide certified structural calculations?',
        },
        answer: {
          hu: 'Nem, az oldalon bemutatott szerkezeti tartalmak kizárólag koncepcionális és portfólió-demonstrációs jellegűek.',
          en: 'No, all structural descriptions on this website are strictly conceptual and for portfolio demonstration.',
        },
      },
    ],
  },
  {
    id: 'srv-engineering-design',
    code: 'SRV-04',
    slug: 'engineering-design',
    title: { hu: 'Mérnöki tervezés és koordináció', en: 'Engineering Design & Coordination' },
    shortTitle: { hu: 'Mérnöki tervezés', en: 'Engineering Design' },
    summary: {
      hu: 'Szakági koncepcióalkotás, BIM-alapú térbeli koordináció és kivitelezhetőségi tervezés.',
      en: 'Multidisciplinary concept design, BIM spatial coordination, and constructability-focused detailing.',
    },
    problemStatement: {
      hu: 'A különálló irodákban készülő, egymással nem egyeztetett tervek a kivitelezés során drága és időigényes ütközésekhez vezetnek. Közös digitális adatkörnyezetben hangoljuk össze az összes szakágat.',
      en: 'Siloed design packages routinely create costly field clashes during execution. We align architectural, structural, and MEP designs inside a shared BIM environment.',
    },
    description: {
      hu: 'Az előzetes megvalósíthatósági vázlatoktól a federált BIM-koordinációig strukturált keretet adunk a tervezési döntéseknek, biztosítva a tervek műszaki koherenciáját.',
      en: 'From early feasibility massing to federated BIM coordination, we impose disciplined technical clarity across every design package.',
    },
    image: {
      id: 'srv-img-04',
      src: '/images/about/forge-studio-engineering.jpg',
      alt: {
        hu: 'Mérnöki tervezőasztal műszaki rajzokkal és szerkezeti mintákkal',
        en: 'Engineering studio table with technical drawings and structural samples',
      },
      caption: {
        hu: 'Integrált mérnöki és BIM-koordinációs munkafolyamat',
        en: 'Integrated engineering and BIM coordination workflow',
      },
      category: 'technical',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Koncepciós és funkcionális alaprajzi rendszerek kidolgozása',
        'Federált BIM-modellek összeépítése és automatizált ütközésvizsgálat',
        'Gépészeti, villamos és tartószerkezeti nyomvonal-zónák kijelölése',
        'Kivitelezhetőségi (constructability) tervellenőrzések vezetése',
        'Tervváltozások és szakági módosítások verziókövetett kezelése',
      ],
      en: [
        'Developing conceptual spatial layouts and technical zoning',
        'Federating discipline BIM models and running clash detection',
        'Establishing dedicated structural, HVAC, and electrical corridors',
        'Leading constructability reviews prior to site tender',
        'Managing revision-controlled drawing and model releases',
      ],
    },
    applicationAreas: {
      hu: ['Zöldmezős ipari beruházások', 'Kutatási és irodaközpontok', 'Komplex átalakítások', 'Design & Build projektek'],
      en: ['Greenfield Industrial Sites', 'R&D & Office Campuses', 'Complex Retrofits', 'Design & Build Delivery'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'BIM-végrehajtási terv', en: 'BIM Execution Framework' },
        description: {
          hu: 'Koordinátarendszerek, modellszintek és elnevezési szabványok rögzítése.',
          en: 'Setting shared coordinate origins, model LOD targets, and naming protocols.',
        },
      },
      {
        step: '02',
        title: { hu: 'Koncepció és zónázás', en: 'Concept & Corridor Zoning' },
        description: {
          hu: 'Szerkezeti és gépészeti főirányok térbeli szeparációjának kialakítása.',
          en: 'Allocating clean vertical and horizontal zones for structure and MEP trunks.',
        },
      },
      {
        step: '03',
        title: { hu: 'Ütközésmentesítő ciklusok', en: 'Iterative Clash Resolution' },
        description: {
          hu: 'Heti modellösszevonás és szakági ütközések strukturált lezárása.',
          en: 'Weekly model federation and closed-loop resolution of interdisciplinary clashes.',
        },
      },
      {
        step: '04',
        title: { hu: 'Kiadási csomag ellenőrzése', en: 'Release Audit' },
        description: {
          hu: 'Egységes kiviteli dokumentáció és mennyiségi kivonatok validálása.',
          en: 'Auditing final package consistency and model-linked quantity schedules.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-bim', 'comp-design', 'comp-docs'],
    relatedServiceIds: ['srv-mep-coordination', 'srv-structural-works', 'srv-cost-planning'],
    faqs: [
      {
        id: 'ed-faq-1',
        question: {
          hu: 'Milyen előnye van a BIM-alapú tervezési koordinációnak?',
          en: 'What is the primary benefit of BIM-based design coordination?',
        },
        answer: {
          hu: 'A térbeli ütközések – például gépészeti csatornák és acél tartóelemek találkozása – még a gyártás és a helyszíni szerelés előtt azonosíthatók.',
          en: 'Spatial conflicts—such as ductwork colliding with structural bracing—are detected digitally before fabrication or site erection begins.',
        },
      },
      {
        id: 'ed-faq-2',
        question: {
          hu: 'Összeegyeztethető-e külső építész vagy technológiai tervezővel?',
          en: 'Can this workflow integrate with external architects or process designers?',
        },
        answer: {
          hu: 'Igen, nyílt IFC-szabványokra épülő közös adatkörnyezetben több független tervezőiroda modellje is hatékonyan összefésülhető.',
          en: 'Yes, an open IFC-based Common Data Environment allows multiple external design consultants to collaborate smoothly.',
        },
      },
      {
        id: 'ed-faq-3',
        question: {
          hu: 'Kiváltja-e a koncepciótervezés a hatósági engedélyezést?',
          en: 'Does conceptual coordination replace statutory permitting?',
        },
        answer: {
          hu: 'Nem, minden valódi építési projektben a vonatkozó jogszabályok szerinti jogosult tervezői és hatósági eljárások szükségesek.',
          en: 'No. Any real-world construction project requires licensed engineers of record and statutory permitting processes.',
        },
      },
    ],
  },
  {
    id: 'srv-project-management',
    code: 'SRV-05',
    slug: 'project-management',
    title: { hu: 'Projektmenedzsment', en: 'Project Management' },
    shortTitle: { hu: 'Projektmenedzsment', en: 'Project Management' },
    summary: {
      hu: 'Beruházások strukturált irányítása az ütemezés, a műszaki kockázatok, a kommunikáció és a minőség felett.',
      en: 'Structured governance of investment schedules, technical risk, stakeholder alignment, and quality control.',
    },
    problemStatement: {
      hu: 'Összetett beruházásoknál a beruházó belső csapata gyakran nem rendelkezik kapacitással a napi szakági döntések, határidők és műszaki kockázatok követésére. Átlátható riportinggal és döntés-előkészítéssel védjük a projekt céljait.',
      en: 'Internal client teams often lack bandwidth to govern daily technical interfaces, critical paths, and change risks. We provide transparent reporting and structured decision frameworks.',
    },
    description: {
      hu: 'A projekt életciklusának minden szakaszában egységes mérföldkő-követést, kockázati regisztert és döntési fegyelmet biztosítunk a megvalósítás kiszámíthatósága érdekében.',
      en: 'Across every project stage, we maintain milestone governance, risk registers, and disciplined communication to keep delivery predictable.',
    },
    image: {
      id: 'srv-img-05',
      src: '/images/projects/meridian-campus-cover.jpg',
      alt: {
        hu: 'Modern irodakomplexum geometrikus homlokzata',
        en: 'Modern corporate office campus geometric facade',
      },
      caption: {
        hu: 'Projektirányítás és mérföldkő-menedzsment',
        en: 'Project governance and milestone management',
      },
      category: 'completed',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Mester-ütemterv és kritikus út folyamatos monitorozása',
        'Beruházói döntés-előkészítés és rendszeres vezetői riporting',
        'Műszaki, ütemezési és interfész-kockázatok nyilvántartása',
        'Tervezői és kivitelezői kooperációk vezetése',
        'Változáskezelési kérelmek műszaki és ütemezési hatásvizsgálata',
      ],
      en: [
        'Master schedule and critical-path tracking',
        'Executive decision briefs and structured progress reporting',
        'Active technical, schedule, and interface risk registers',
        'Chairing multidisciplinary design and site coordination meetings',
        'Impact assessment of scope changes on schedule and sequence',
      ],
    },
    applicationAreas: {
      hu: ['Többfázisú fejlesztések', 'Vállalati központok', 'Kereskedelmi projektek', 'Üzemkorszerűsítések'],
      en: ['Multi-Phase Developments', 'Corporate Campuses', 'Commercial Centers', 'Plant Upgrades'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Irányítási struktúra felállítása', en: 'Governance Setup' },
        description: {
          hu: 'Kommunikációs rend, felelősségi mátrix és riporting-ritmus meghatározása.',
          en: 'Establishing reporting cadence, RACI matrix, and escalation channels.',
        },
      },
      {
        step: '02',
        title: { hu: 'Alapvonalak rögzítése', en: 'Baseline Locking' },
        description: {
          hu: 'Hatókör, mérföldkövek és költségkeret-struktúra összehangolt jóváhagyása.',
          en: 'Aligning baseline scope, milestone targets, and cost breakdown structure.',
        },
      },
      {
        step: '03',
        title: { hu: 'Végrehajtási kontroll', en: 'Execution Control' },
        description: {
          hu: 'Heti előrehaladás-mérés, kockázatkezelés és szűk keresztmetszetek feloldása.',
          en: 'Weekly progress tracking, risk mitigation, and bottleneck resolution.',
        },
      },
      {
        step: '04',
        title: { hu: 'Zárás és archiválás', en: 'Project Closeout' },
        description: {
          hu: 'Átadás-átvételi folyamat lezárása és tanulságok dokumentálása.',
          en: 'Formal handover completion and lessons-learned archival.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-scheduling', 'comp-cost', 'comp-qa'],
    relatedServiceIds: ['srv-cost-planning', 'srv-general-contracting', 'srv-engineering-design'],
    faqs: [
      {
        id: 'pm-faq-1',
        question: {
          hu: 'Miben tér el a projektmenedzsment a generálkivitelezéstől?',
          en: 'How does project management differ from general contracting?',
        },
        answer: {
          hu: 'A projektmenedzsment a beruházói érdekek mentén felügyeli a teljes tervezési, beszerzési és kivitelezési folyamatot, míg a generálkivitelezés maga a helyszíni építési megvalósítás.',
          en: 'Project management governs the entire lifecycle—planning, design, procurement, and oversight—on the client’s behalf, whereas general contracting delivers the physical build.',
        },
      },
      {
        id: 'pm-faq-2',
        question: {
          hu: 'Hogyan jelenik meg az ütemtervkövetés az oldalon?',
          en: 'How is schedule tracking demonstrated on this site?',
        },
        answer: {
          hu: 'Minden esettanulmányban egy adatvezérelt, interaktív projektidővonal szemlélteti a párhuzamos fázisokat és mérföldköveket.',
          en: 'Each project case study includes a data-driven interactive timeline illustrating parallel workstreams and milestones.',
        },
      },
      {
        id: 'pm-faq-3',
        question: {
          hu: 'Használható-e a szolgáltatás több párhuzamos helyszínen?',
          en: 'Can this governance structure apply across multiple sites?',
        },
        answer: {
          hu: 'Igen, az egységes kódrendszer és riporting-modell több telephely egyidejű fejlesztését is átláthatóvá teszi.',
          en: 'Yes, standardized coding and reporting templates scale cleanly across multi-site capital programs.',
        },
      },
    ],
  },
  {
    id: 'srv-building-renovation',
    code: 'SRV-06',
    slug: 'building-renovation',
    title: { hu: 'Épületfelújítás és korszerűsítés', en: 'Building Renovation & Modernization' },
    shortTitle: { hu: 'Épületfelújítás', en: 'Building Renovation' },
    summary: {
      hu: 'Meglévő ipari, kereskedelmi és városi épületek szerkezeti megerősítése és műszaki megújítása.',
      en: 'Structural strengthening and technical modernization of existing industrial, commercial, and urban buildings.',
    },
    problemStatement: {
      hu: 'A meglévő épületek átalakítása kiszámíthatatlan rejtett szerkezeti és közműállapotokat rejthet. 3D felméréssel és fázisolt bontási-építési stratégiával csökkentjük a meglepetéseket.',
      en: 'Existing structures carry latent structural and utility unknowns. We mitigate surprises with 3D laser-scan baselines and phased intervention sequencing.',
    },
    description: {
      hu: 'Ipari barnamezős csarnokoktól a belvárosi épületek teljes belső és homlokzati megújításáig strukturált mérnöki tervezéssel és kivitelezéssel adunk új életciklust a meglévő állománynak.',
      en: 'From industrial brownfield conversions to inner-city architectural and MEP overhauls, we engineer second lifecycles for existing building stock.',
    },
    image: {
      id: 'srv-img-06',
      src: '/images/projects/foundry-04-cover.jpg',
      alt: {
        hu: 'Egykori ipari csarnoképület modern acél-beton korszerűsítése',
        en: 'Modernized former industrial foundry building in steel and concrete',
      },
      caption: {
        hu: 'Meglévő ipari szerkezet korszerűsítése',
        en: 'Modernization of existing industrial structure',
      },
      category: 'exterior',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Pontfelhős épületfelmérés és meglévő állományi BIM-modell létrehozása',
        'Szerkezeti megerősítések és új nyílásáttörések kivitelezése',
        'Homlokzati hőtechnikai burkolatcsere és nyílászáró-korszerűsítés',
        'Elavult gépészeti és villamos hálózatok teljes cseréje',
        'Korlátozott városi vagy szomszédos üzemelés melletti logisztika',
      ],
      en: [
        'Point-cloud surveying and as-built BIM model reconstruction',
        'Targeted structural reinforcement and new slab/wall openings',
        'Thermal envelope upgrades and high-performance glazing replacement',
        'Full replacement of legacy mechanical and electrical systems',
        'Constrained urban or adjacent-operation logistics management',
      ],
    },
    applicationAreas: {
      hu: ['Barnamezős ipari csarnokok', 'Városi irodaházak', 'Kereskedelmi épületek', 'Technológiai átállások'],
      en: ['Industrial Brownfield Halls', 'Urban Office Buildings', 'Retail Assets', 'Facility Re-tooling'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Állapotfelmérés és diagnosztika', en: 'Survey & Diagnostics' },
        description: {
          hu: 'Geometriai szkennelés, szerkezeti feltárások és meglévő közművek azonosítása.',
          en: 'Laser scanning, intrusive structural probes, and existing utility tracing.',
        },
      },
      {
        step: '02',
        title: { hu: 'Beavatkozási koncepció', en: 'Intervention Strategy' },
        description: {
          hu: 'Megtartandó és cserélendő elemek szétválasztása, ideiglenes megtámasztások tervezése.',
          en: 'Defining retained vs. demolished scope alongside temporary shoring plans.',
        },
      },
      {
        step: '03',
        title: { hu: 'Fázisolt átépítés', en: 'Phased Reconstruction' },
        description: {
          hu: 'Szelektív bontás, szerkezetmegerősítés, új burok és korszerű épületgépészet.',
          en: 'Selective demolition, structural strengthening, new envelope, and modern MEP.',
        },
      },
      {
        step: '04',
        title: { hu: 'Újraüzemelési átadás', en: 'Re-Commissioning' },
        description: {
          hu: 'Frissített megvalósulási dokumentáció átadása az új funkcióhoz igazítva.',
          en: 'Updated as-built documentation calibrated to the modernized building use.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-structural', 'comp-mep', 'comp-docs'],
    relatedServiceIds: ['srv-structural-works', 'srv-mep-coordination', 'srv-general-contracting'],
    faqs: [
      {
        id: 'ren-faq-1',
        question: {
          hu: 'Mikor érdemes megtartani a meglévő vázszerkezetet bontás helyett?',
          en: 'When does retaining an existing structural frame make engineering sense?',
        },
        answer: {
          hu: 'Ha az alapozás és a fő tartóváz állapota megfelelő, valamint a meglévő pillérraszter kompatibilis az új funkcionális elrendezéssel.',
          en: 'When foundations and primary frames are structurally sound and column spacing aligns with the updated operational layout.',
        },
      },
      {
        id: 'ren-faq-2',
        question: {
          hu: 'Hogyan csökkentik a váratlan helyszíni problémákat felújításnál?',
          en: 'How are unforeseen site conditions mitigated during retrofits?',
        },
        answer: {
          hu: 'Előzetes feltárásokkal, digitális pontfelhő-felméréssel és tartalék-ütemezési pufferekkel a kritikus csomópontoknál.',
          en: 'Through intrusive pre-construction probes, laser-scan documentation, and contingency buffers at critical tie-in nodes.',
        },
      },
      {
        id: 'ren-faq-3',
        question: {
          hu: 'Elvégezhető-e a korszerűsítés szakaszosan?',
          en: 'Can modernization be delivered in phases?',
        },
        answer: {
          hu: 'Igen, szárnyankénti vagy szintenkénti leválasztással, ideiglenes közműáthidalással és porvédelmi zónákkal.',
          en: 'Yes, via wing-by-wing or floor-by-floor isolation, temporary utility bypasses, and dust-containment barriers.',
        },
      },
    ],
  },
  {
    id: 'srv-mep-coordination',
    code: 'SRV-07',
    slug: 'mep-coordination',
    title: { hu: 'Épületgépészeti és villamos koordináció', en: 'MEP & Electrical Coordination' },
    shortTitle: { hu: 'Gépészeti koordináció', en: 'MEP Coordination' },
    summary: {
      hu: 'Légtechnikai, fűtési-hűtési, oltóvíz- és erős-/gyengeáramú rendszerek térbeli és műszaki összehangolása.',
      en: 'Spatial and technical synchronization of HVAC, hydronic, fire suppression, and power/ELV systems.',
    },
    problemStatement: {
      hu: 'A modern ipari és irodai létesítményekben a gépészeti és villamos rendszerek sűrűsége sokszor meghaladja a tartószerkezeti csomópontok komplexitását. A rendezett nyomvonal-kiosztás alapfeltétele a gyors szerelésnek és az egyszerű karbantartásnak.',
      en: 'In modern industrial and technical facilities, MEP density often rivals structural complexity. Disciplined corridor zoning is essential for rapid installation and lifecycle maintainability.',
    },
    description: {
      hu: 'Összehangoljuk a gépészeti központok elhelyezését, a födém- és faláttöréseket, valamint a mennyezeti zónák magassági rétegezését minden szakág között.',
      en: 'We align central plant rooms, slab penetrations, and overhead service elevations across mechanical, sprinkler, electrical, and controls packages.',
    },
    image: {
      id: 'srv-img-07',
      src: '/images/projects/detail-mep-corridor.jpg',
      alt: {
        hu: 'Összehangolt ipari épületgépészeti és kábeltálca-folyosó',
        en: 'Coordinated industrial MEP piping and cable tray distribution corridor',
      },
      caption: {
        hu: 'Rendszerintegráció és szakági nyomvonalkoordináció',
        en: 'Systems integration and MEP corridor coordination',
      },
      category: 'technical',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Mennyezeti és aknás nyomvonal-rétegezés meghatározása',
        'Főgépészeti központok és transzformátor-helyiségek elrendezési egyeztetése',
        'Szerkezeti áttörések és rögzítési konzolok előzetes koordinálása',
        'Épületfelügyeleti (BMS) és tűzvédelmi vezérlések interfész-ellenőrzése',
        'Integrált rendszertesztelési és beszabályozási ütemterv vezetése',
      ],
      en: [
        'Overhead corridor layering and vertical riser shaft zoning',
        'Central plant room and substation spatial coordination',
        'Pre-coordination of structural penetrations and trapeze hangers',
        'BMS automation and fire-safety interlock interface verification',
        'Integrated testing, balancing, and commissioning scheduling',
      ],
    },
    applicationAreas: {
      hu: ['Gyártóüzemek', 'Kutatási laboratóriumok', 'Irodaházak', 'Műszaki létesítmények'],
      en: ['Production Plants', 'R&D Laboratories', 'Office Campuses', 'Technical Substations'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Közmű- és teljesítményigények', en: 'Load & Utility Mapping' },
        description: {
          hu: 'Szakági kapacitások, hűtő-fűtő gerincek és villamos betáplálások összesítése.',
          en: 'Consolidating thermal loads, ventilation airflows, and electrical feeder requirements.',
        },
      },
      {
        step: '02',
        title: { hu: 'Magassági zónázás BIM-ben', en: 'Elevation Zoning in BIM' },
        description: {
          hu: 'Dedikált sávok kijelölése légcsatornák, csövek, sprinkler és kábeltálcák számára.',
          en: 'Assigning dedicated elevation bands for ducts, piping, sprinklers, and cable trays.',
        },
      },
      {
        step: '03',
        title: { hu: 'Szerelési sorrend koordináció', en: 'Installation Sequencing' },
        description: {
          hu: 'Top-down szerelési sorrend és nyomáspróba-ablakok összehangolása.',
          en: 'Sequencing top-down rough-in and pressure-test milestones across trades.',
        },
      },
      {
        step: '04',
        title: { hu: 'Beszabályozás és próbaüzem', en: 'Balancing & Commissioning' },
        description: {
          hu: 'Működési tesztek és integrált biztonsági mátrix ellenőrzése.',
          en: 'Functional testing and verification of integrated safety cause-and-effect matrices.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-mep', 'comp-bim', 'comp-qa'],
    relatedServiceIds: ['srv-engineering-design', 'srv-industrial-halls', 'srv-building-renovation'],
    faqs: [
      {
        id: 'mep-faq-1',
        question: {
          hu: 'Miért okoz gondot, ha a kábeltálcák és a légcsatornák nincsenek zónázva?',
          en: 'Why does lack of zoning between cable trays and ductwork cause delays?',
        },
        answer: {
          hu: 'Zónázás nélkül a helyszínen érkező első szakág elzárhatja a később szerelendő rendszerek helyét, ami bontáshoz és belmagasság-csökkenéshez vezet.',
          en: 'Without fixed elevation bands, early trades obstruct later installations, forcing field rerouting, rework, or lowered ceilings.',
        },
      },
      {
        id: 'mep-faq-2',
        question: {
          hu: 'Tartalmaz-e ez a szolgáltatás karbantartási szempontokat?',
          en: 'Are maintenance clearances part of MEP coordination?',
        },
        answer: {
          hu: 'Igen, minden osztó-gyűjtő, elzáró szerelvény, zsalumozgató és elektromos szekrény előtt rögzítjük a hozzáférési zónákat.',
          en: 'Yes, service clearances in front of dampers, valves, access hatches, and switchgear are verified inside the coordination model.',
        },
      },
      {
        id: 'mep-faq-3',
        question: {
          hu: 'Milyen projektekben kulcsfontosságú a szakági koordináció?',
          en: 'Which project types depend most heavily on MEP coordination?',
        },
        answer: {
          hu: 'Különösen a technológiai gyártóüzemekben, kutatási központokban, modern irodaházakban és meglévő épületek korszerűsítésében.',
          en: 'Process manufacturing facilities, R&D laboratories, dense office buildings, and complex building retrofits.',
        },
      },
    ],
  },
  {
    id: 'srv-cost-planning',
    code: 'SRV-08',
    slug: 'cost-planning',
    title: { hu: 'Műszaki előkészítés és költségtervezés', en: 'Technical Preparation & Cost Planning' },
    shortTitle: { hu: 'Műszaki előkészítés', en: 'Cost & Pre-Con' },
    summary: {
      hu: 'Átlátható műszaki csomagbontás, mennyiség-ellenőrzés és kivitelezési ütemezési előkészítés.',
      en: 'Transparent trade-package scoping, quantity verification, and pre-construction schedule preparation.',
    },
    problemStatement: {
      hu: 'A hiányosan előkészített tendercsomagok összehasonlíthatatlan ajánlatokhoz és a kivitelezés közbeni pótmunkákhoz vezetnek. Strukturált műszaki kiírással és költségbontással tesszük összehasonlíthatóvá a megoldásokat.',
      en: 'Incomplete tender packages lead to incomparable bids and mid-project variation claims. Structured BOQ breakdowns and technical scopes make options transparent.',
    },
    description: {
      hu: 'A koncepciótól a kivitelezés indításáig mennyiségi ellenőrzést, csomaghatár-tisztázást és műszaki alternatíva-értékelést végzünk, hogy a döntéshozatal valós műszaki paraméterekre támaszkodjon.',
      en: 'From concept through mobilization, we perform quantity audits, scope boundary checks, and technical option analyses to ground decisions in clear scope parameters.',
    },
    image: {
      id: 'srv-img-08',
      src: '/images/projects/northline-distribution-cover.jpg',
      alt: {
        hu: 'Logisztikai központ strukturált előregyártott homlokzata',
        en: 'Structured precast facade of a logistics distribution center',
      },
      caption: {
        hu: 'Műszaki előkészítés és beruházási struktúra',
        en: 'Pre-construction engineering and scope structuring',
      },
      category: 'technical',
      width: 1600,
      height: 1000,
    },
    responsibilities: {
      hu: [
        'Tételes mennyiségi felmérések (MTO/BOQ) ellenőrzése a tervek alapján',
        'Szakági csomaghatárok és interfész-felelősségek rögzítése',
        'Műszaki alternatívák (value engineering) összehasonlító elemzése',
        'Előkészítési és beszerzési kritikus út megtervezése',
        'Változáskezelési értékelő rendszer felépítése',
      ],
      en: [
        'Auditing itemized bills of quantities (BOQ) against design packages',
        'Clarifying trade package boundaries and interface responsibilities',
        'Comparative technical value-engineering evaluations',
        'Mapping pre-construction and long-lead procurement critical paths',
        'Establishing structured variation-review protocols',
      ],
    },
    applicationAreas: {
      hu: ['Beruházás-előkészítés', 'Tendercsomag-készítés', 'Kivitelezési ütemezés', 'Költségkeret-kontroll'],
      en: ['Capital Planning', 'Tender Structuring', 'Construction Scheduling', 'Budget Control'],
    },
    processSteps: [
      {
        step: '01',
        title: { hu: 'Dokumentációs hézagelemzés', en: 'Scope Gap Audit' },
        description: {
          hu: 'A rendelkezésre álló tervek hiányosságainak és ellentmondásainak feltárása.',
          en: 'Identifying missing details, ambiguities, and overlaps across design documents.',
        },
      },
      {
        step: '02',
        title: { hu: 'Szakági csomagbontás', en: 'Package Structuring' },
        description: {
          hu: 'Munkanemek logikus felosztása a beszerzési stratégia mentén.',
          en: 'Segmenting works into clean, non-overlapping procurement packages.',
        },
      },
      {
        step: '03',
        title: { hu: 'Műszaki opcióértékelés', en: 'Option Benchmarking' },
        description: {
          hu: 'Szerkezeti és gépészeti alternatívák összehasonlítása ütemezési és kivitelezhetőségi alapon.',
          en: 'Comparing structural and MEP alternatives on schedule impact and buildability.',
        },
      },
      {
        step: '04',
        title: { hu: 'Indításra kész alapdokumentáció', en: 'Execution-Ready Baseline' },
        description: {
          hu: 'Összehangolt műszaki csomag és referenciakeret átadása a tendereztetéshez.',
          en: 'Delivering an aligned baseline specification and schedule for procurement.',
        },
      },
    ],
    relatedCompetencyIds: ['comp-cost', 'comp-precon', 'comp-docs'],
    relatedServiceIds: ['srv-project-management', 'srv-engineering-design', 'srv-general-contracting'],
    faqs: [
      {
        id: 'cp-faq-1',
        question: {
          hu: 'Az ajánlatkérő rendszer pontos kivitelezési árat számol ki?',
          en: 'Does the quote wizard on this site calculate binding construction pricing?',
        },
        answer: {
          hu: 'Nem. Az ajánlatkérési felület csak demonstrációs költségkeret-kategóriákat és előkészítési összesítőt mutat, valódi árajánlatot nem generál.',
          en: 'No. The quote workflow displays demonstration budget tiers and a readiness summary only—it does not produce binding construction pricing.',
        },
      },
      {
        id: 'cp-faq-2',
        question: {
          hu: 'Miért fontos a csomaghatárok tisztázása a kivitelezés előtt?',
          en: 'Why is clarifying package boundaries critical before construction?',
        },
        answer: {
          hu: 'A tisztázatlan csomópontok – például a födémáttörések tűzvédelmi lezárása vagy a gépalapok kiegészítő acélszerkezete – tipikus forrásai a későbbi vitáknak.',
          en: 'Undefined interfaces—such as fire-stopping of penetrations or secondary steel supports—are the primary source of field disputes and delays.',
        },
      },
      {
        id: 'cp-faq-3',
        question: {
          hu: 'Hogyan kapcsolódik a költségtervezés a BIM-hez?',
          en: 'How does cost planning connect to BIM?',
        },
        answer: {
          hu: 'A jól strukturált modell elemei közvetlen mennyiségi ellenőrzést tesznek lehetővé a tervezési fázisok előrehaladtával.',
          en: 'Well-structured model elements support direct quantity verification as design packages mature.',
        },
      },
    ],
  },
]
