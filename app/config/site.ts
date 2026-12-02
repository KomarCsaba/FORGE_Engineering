/**
 * Központi vállalati és alkalmazáskonfiguráció.
 * Kizárólag demonstrációs célú, fiktív elérhetőségekkel és metaadat-beállításokkal.
 */

export const SITE_CONFIG = {
  brandName: 'FORGE Engineering',
  shortMark: 'FORGE',
  slogan: {
    hu: 'Precízen építve. A jövőre tervezve.',
    en: 'Built with precision. Engineered for tomorrow.',
  },
  demoContact: {
    city: {
      hu: 'Budapest – Koncepcionális Ipari Zóna',
      en: 'Budapest – Conceptual Industrial District',
    },
    address: {
      hu: 'Demo Mérnöki Park, 1000 Budapest (Fiktív demonstrációs helyszín)',
      en: 'Demo Engineering Park, 1000 Budapest (Fictional Demo Location)',
    },
    coordinates: '47.4979° N, 19.0402° E [CONCEPT]',
    email: 'demo-inquiry@forge-concept.example',
    phone: '+36 1 000 0000 (Demo)',
    hours: {
      hu: 'H–P: 08:00 – 17:00 (Demonstrációs adat)',
      en: 'Mon–Fri: 08:00 – 17:00 (Demonstration Data)',
    },
  },
  disclaimer: {
    hu: 'A FORGE Engineering egy fiktív építőipari és mérnöki vállalat webfejlesztési koncepciója. A projektek, műszaki adatok, személyek és szolgáltatások demonstrációs célokat szolgálnak.',
    en: 'FORGE Engineering is a web development concept for a fictional construction and engineering company. All projects, technical specifications, personnel profiles, and services are presented for demonstration purposes only.',
  },
  maxUploadFileSizeBytes: 10 * 1024 * 1024, // 10 MB demonstrációs korlát
  maxUploadFileCount: 5,
  allowedUploadExtensions: ['.pdf', '.dwg', '.dxf', '.ifc', '.xlsx', '.docx', '.png', '.jpg'],
} as const
