/**
 * Interaktív projekt-előkészítési összesítő – determinisztikus szabálymotor.
 * Nem ad valódi mérnöki szakvéleményt vagy árajánlatot; kizárólag az űrlapadatokból vezet le
 * koncepcionális következő fázisokat és előkészítési dokumentumlistát.
 */

import type { LocalizedStringArray, LocalizedText } from '~/types/domain'
import type {
  QuoteReadinessStage,
  QuoteSelection,
  ReadinessAssessment,
  ReadinessPhasePreview,
} from '~/types/quote'
import { getProjectSizeCategory } from './formatting'

const PHASE_PIPELINE: Array<{
  code: string
  stageKey: QuoteReadinessStage
  title: LocalizedText
  note: LocalizedText
}> = [
  {
    code: '01',
    stageKey: 'initial_idea',
    title: { hu: 'Igényfelmérés és telekvizsgálat', en: 'Needs Assessment & Site Review' },
    note: {
      hu: 'Funkcionális program, beépítési keretek és közmű-kapacitási alapadatok rögzítése.',
      en: 'Defining functional brief, zoning envelope, and baseline utility capacity checks.',
    },
  },
  {
    code: '02',
    stageKey: 'concept_ready',
    title: { hu: 'Koncepció és megvalósíthatóság', en: 'Concept & Feasibility' },
    note: {
      hu: 'Tömegalakítási opciók, szerkezeti rendszerjavaslatok és beruházási ütemterv-vázlat.',
      en: 'Massing options, structural system framing, and preliminary master schedule.',
    },
  },
  {
    code: '03',
    stageKey: 'design_in_progress',
    title: { hu: 'Mérnöki és szakági tervezés', en: 'Engineering & Multidisciplinary Design' },
    note: {
      hu: 'Építészeti, tartószerkezeti, gépészeti és villamos BIM-modellek összehangolása.',
      en: 'Coordinating architectural, structural, mechanical, and electrical BIM models.',
    },
  },
  {
    code: '04',
    stageKey: 'execution_plans_ready',
    title: { hu: 'Kivitelezési előkészítés és költségterv', en: 'Pre-Construction & Cost Planning' },
    note: {
      hu: 'Kiviteli tervellenőrzés, tételes költségkeret-kontroll és alvállalkozói csomagbontás.',
      en: 'Execution drawing review, cost baseline control, and trade package breakdown.',
    },
  },
  {
    code: '05',
    stageKey: 'contractor_selection',
    title: { hu: 'Kivitelezés és műszaki átadás', en: 'Construction & Technical Handover' },
    note: {
      hu: 'Helyszíni munkaszervezés, szakági minőség-ellenőrzés és megvalósulási dokumentáció.',
      en: 'Site execution management, discipline QA checks, and as-built documentation.',
    },
  },
]

const STAGE_ORDER: Record<QuoteReadinessStage, number> = {
  initial_idea: 0,
  concept_ready: 1,
  design_in_progress: 2,
  execution_plans_ready: 3,
  contractor_selection: 4,
}

export function buildReadinessAssessment(selection: QuoteSelection): ReadinessAssessment {
  const hasValidFloorArea =
    typeof selection.floorArea === 'number' &&
    Number.isFinite(selection.floorArea) &&
    selection.floorArea > 0
  const sizeCategory: ReadinessAssessment['sizeCategory'] = hasValidFloorArea
    ? getProjectSizeCategory(selection.floorArea as number)
    : 'unspecified'
  const readinessStage: QuoteReadinessStage = selection.readiness || 'initial_idea'
  const activeIndex = STAGE_ORDER[readinessStage]

  const nextPhases: ReadinessPhasePreview[] = PHASE_PIPELINE.map((item, idx) => {
    let status: ReadinessPhasePreview['status'] = 'upcoming'
    if (idx < activeIndex) status = 'completed_concept'
    else if (idx === activeIndex) status = 'active_focus'

    return {
      code: item.code,
      title: item.title,
      status,
      note: item.note,
    }
  })

  const huDocs: string[] = []
  const enDocs: string[] = []

  if (activeIndex <= 1) {
    huDocs.push('Telekkönyvi és övezeti szabályozási összefoglaló')
    enDocs.push('Site boundary and local zoning framework summary')
    huDocs.push('Előzetes funkcionális és technológiai helyiséglista')
    enDocs.push('Preliminary functional and technical space program')
  }

  if (activeIndex >= 1 && activeIndex <= 3) {
    huDocs.push('Geotechnikai és közmű-csatlakozási alaptérképek')
    enDocs.push('Geotechnical investigation and utility connection base maps')
  }

  if (selection.projectType === 'renovation' || selection.services.includes('building_modernization')) {
    huDocs.push('Meglévő épületállomány felmérési dokumentációja (pontfelhő / alaprajz)')
    enDocs.push('Existing building survey documentation (point cloud / as-built drawings)')
  }

  if (selection.services.includes('technical_coordination') || selection.services.includes('design')) {
    huDocs.push('BIM-végrehajtási keretrendszer és szakági ütközésvizsgálati lista')
    enDocs.push('BIM execution framework and discipline clash-resolution checklist')
  }

  if (selection.services.includes('cost_planning') || activeIndex >= 2) {
    huDocs.push('Szakági munkanemekre bontott árazatlan költségvetési kiírás (BOQ)')
    enDocs.push('Discipline-segmented unpriced Bill of Quantities (BOQ)')
  }

  if (activeIndex >= 3 || selection.services.includes('general_contracting')) {
    huDocs.push('Felvonulási és helyszíni logisztikai ütemterv-koncepció')
    enDocs.push('Site mobilization and construction logistics plan concept')
  }

  // Biztosítjuk, hogy legalább 3 dokumentum szerepeljen minden állapotban
  if (huDocs.length < 3) {
    huDocs.push('Mérföldkő-ütemterv és minőség-ellenőrzési mintaterv')
    enDocs.push('Milestone master schedule and quality assurance plan template')
  }

  const recommendedDocuments: LocalizedStringArray = {
    hu: huDocs,
    en: enDocs,
  }

  let coordinationFocus: LocalizedText = {
    hu: 'A megadott paraméterek alapján az előkészítés fókuszában a koncepcióalkotás és a szakági keretfeltételek rögzítése áll.',
    en: 'Based on the selected inputs, preparation focuses on concept framing and establishing multidisciplinary technical baselines.',
  }

  if (sizeCategory === 'unspecified') {
    coordinationFocus = {
      hu: 'A tervezett bruttó alapterület még nincs meghatározva: a pontosabb léptékbesoroláshoz és szakági erőforrás-tervezéshez adja meg a becsült alapterületet a 3. lépésben.',
      en: 'Gross floor area is not yet specified: provide an estimated floor area in Step 3 to refine project scale classification and engineering planning.',
    }
  } else if (sizeCategory === 'large' || sizeCategory === 'mega') {
    coordinationFocus = {
      hu: 'Nagy léptékű beruházási profil: kiemelt jelentőségű a párhuzamos szakági ütemezés, a helyszíni logisztika és a digitális BIM-koordináció.',
      en: 'Large-scale project profile: parallel trade scheduling, site logistics, and digital BIM coordination require structured early alignment.',
    }
  } else if (selection.projectType === 'renovation') {
    coordinationFocus = {
      hu: 'Meglévő állomány korszerűsítése: a műszaki felmérés, a bontási-építési fázisolás és az esetleges üzemfenntartás összehangolása az elsődleges szempont.',
      en: 'Existing asset modernization: existing condition surveys, phased interventions, and operational continuity are the primary coordination drivers.',
    }
  } else if (readinessStage === 'execution_plans_ready' || readinessStage === 'contractor_selection') {
    coordinationFocus = {
      hu: 'Előrehaladott előkészítettség: a tervdokumentáció konzisztenciájának ellenőrzése és a kivitelezési csomagok ütemezése áll a középpontban.',
      en: 'Advanced readiness stage: priority shifts to drawing consistency verification and execution trade package scheduling.',
    }
  }

  return {
    sizeCategory,
    readinessStage,
    selectedServiceCount: selection.services.length,
    nextPhases,
    recommendedDocuments,
    coordinationFocus,
  }
}
