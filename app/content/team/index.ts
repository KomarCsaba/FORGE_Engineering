/**
 * A FORGE Engineering fiktív szakmai csapatának hat profilja.
 * Egyik profil sem társít valós személyhez jogosultságot vagy hamis tapasztalatot.
 */

import type { TeamMember } from '~/types/domain'

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-01',
    code: 'PER-01',
    name: 'Kárpáti Balázs',
    monogram: 'KB',
    role: { hu: 'Ügyvezető', en: 'Managing Director' },
    department: { hu: 'Vezetőség', en: 'Executive Leadership' },
    bio: {
      hu: 'A vállalati koncepció stratégiai irányításáért, a beruházói együttműködések struktúrájáért és a projektközpontú működési modellért felelős fiktív vezetői profil.',
      en: 'Fictional executive profile overseeing corporate delivery strategy, client partnership governance, and the project-centered operating model.',
    },
    competencies: {
      hu: ['Beruházási stratégia', 'Szervezeti irányítás', 'B2B projektfejlesztés'],
      en: ['Capital Delivery Strategy', 'Operational Governance', 'B2B Project Structuring'],
    },
    relatedServiceIds: ['srv-general-contracting', 'srv-project-management'],
    portrait: '/images/team/team-01.jpg',
  },
  {
    id: 'team-02',
    code: 'PER-02',
    name: 'Szabó Réka',
    monogram: 'SR',
    role: { hu: 'Műszaki igazgató', en: 'Technical Director' },
    department: { hu: 'Műszaki igazgatóság', en: 'Technical Directorate' },
    bio: {
      hu: 'A tervezési minőségbiztosítás, a szakágak közötti műszaki egység és az előkészítési szabványok koordinációját képviselő fiktív szakmai szerepkör.',
      en: 'Fictional technical leadership profile representing design QA, cross-disciplinary alignment, and pre-construction engineering standards.',
    },
    competencies: {
      hu: ['Műszaki audit', 'Szakági integráció', 'Megvalósíthatósági elemzés'],
      en: ['Technical Audits', 'Multidisciplinary Integration', 'Feasibility Engineering'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-cost-planning'],
    portrait: '/images/team/team-02.jpg',
  },
  {
    id: 'team-03',
    code: 'PER-03',
    name: 'Varga Dániel',
    monogram: 'VD',
    role: { hu: 'Vezető projektmenedzser', en: 'Lead Project Manager' },
    department: { hu: 'Projektmenedzsment', en: 'Project Management' },
    bio: {
      hu: 'Ipari és logisztikai létesítmények mérföldkő-alapú ütemezését, kockázatkezelését és átadási protokolljait szemléltető fiktív szerepkör.',
      en: 'Fictional profile illustrating milestone-driven scheduling, risk governance, and handover protocols for industrial and logistics developments.',
    },
    competencies: {
      hu: ['Kritikus út menedzsment', 'Kockázatkezelés', 'Átadás-átvétel koordináció'],
      en: ['Critical-Path Scheduling', 'Risk Governance', 'Commissioning & Handover'],
    },
    relatedServiceIds: ['srv-project-management', 'srv-industrial-halls'],
    portrait: '/images/team/team-03.jpg',
  },
  {
    id: 'team-04',
    code: 'PER-04',
    name: 'Horváth Levente',
    monogram: 'HL',
    role: { hu: 'Szerkezeti mérnök', en: 'Principal Structural Engineer' },
    department: { hu: 'Szerkezetépítés', en: 'Structural Engineering' },
    bio: {
      hu: 'Acél rácsostartók, előregyártott vasbeton rendszerek és meglévő épületszerkezetek átalakítási koordinációját bemutató fiktív mérnöki profil.',
      en: 'Fictional engineering profile focused on structural steel framing, precast concrete coordination, and existing frame modernization.',
    },
    competencies: {
      hu: ['Acél és vasbeton vázak', 'Csomóponti részletezés', 'Szerkezetmegerősítés'],
      en: ['Steel & Precast Frames', 'Connection Detailing', 'Structural Strengthening'],
    },
    relatedServiceIds: ['srv-structural-works', 'srv-building-renovation'],
    portrait: '/images/team/team-04.jpg',
  },
  {
    id: 'team-05',
    code: 'PER-05',
    name: 'Tóth Gergely',
    monogram: 'TG',
    role: { hu: 'Főépítésvezető', en: 'Lead Site Manager' },
    department: { hu: 'Helyszíni kivitelezés', en: 'Site Operations' },
    bio: {
      hu: 'A helyszíni munkaszervezés, az építési logisztika és a szakági alvállalkozók napi koordinációjának folyamatát reprezentáló fiktív profil.',
      en: 'Fictional profile representing site logistics organization, daily trade coordination, and field quality inspections.',
    },
    competencies: {
      hu: ['Helyszíni logisztika', 'Szakági ütemezés', 'Minőség-ellenőrzés'],
      en: ['Site Logistics', 'Trade Sequencing', 'Field Quality Control'],
    },
    relatedServiceIds: ['srv-general-contracting', 'srv-industrial-halls'],
    portrait: '/images/team/team-05.jpg',
  },
  {
    id: 'team-06',
    code: 'PER-06',
    name: 'Molnár Eszter',
    monogram: 'ME',
    role: { hu: 'BIM-koordinátor', en: 'BIM Coordination Lead' },
    department: { hu: 'Digitális mérnökség', en: 'Digital Engineering' },
    bio: {
      hu: 'A közös adatkörnyezet, a federált 3D modellek ütközésvizsgálata és a digitális megvalósulási dokumentáció koncepcióját bemutató fiktív profil.',
      en: 'Fictional profile representing Common Data Environment workflows, federated 3D clash audits, and digital as-built delivery.',
    },
    competencies: {
      hu: ['Federált BIM-modellek', 'Ütközésvizsgálat', 'Digitális dokumentáció'],
      en: ['Federated BIM Models', 'Clash Auditing', 'Digital Documentation'],
    },
    relatedServiceIds: ['srv-engineering-design', 'srv-mep-coordination'],
    portrait: '/images/team/team-06.jpg',
  },
]
