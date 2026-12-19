# FORGE Engineering – Építőipari és Mérnöki Vállalat Weboldal (Portfóliókoncepció)

![FORGE Engineering – Asztali főoldal](docs/portfolio/01-desktop-home-hero.png)

> **Demonstrációs nyilatkozat:** A FORGE Engineering egy fiktív építőipari és mérnöki vállalat webfejlesztési koncepciója. A projektek, műszaki adatok, személyek és szolgáltatások kizárólag demonstrációs célokat szolgálnak.

---

## Portfólióképernyőképek

| Nézet | Leírás | Képernyőkép |
| --- | --- | --- |
| Asztali főoldal (Hero) | Aszimmetrikus geometrikus hero kompozíció | [01-desktop-home-hero.png](docs/portfolio/01-desktop-home-hero.png) |
| Teljes főoldal | Váltakozó sötét és beton szekciók teljes íve | [02-desktop-home-full.png](docs/portfolio/02-desktop-home-full.png) |
| Projektkatalógus | Többszempontú szűrés és rácsnézet | [03-projects-catalog.png](docs/portfolio/03-projects-catalog.png) |
| Projekt listanézete | Mérnöki projektjegyzék táblázatos nézete | [04-projects-list.png](docs/portfolio/04-projects-list.png) |
| Projekt esettanulmánya | Műszaki adatlap, kihívások és projektbemutatás | [05-project-case-study.png](docs/portfolio/05-project-case-study.png) |
| Interaktív projektidővonal | Adatvezérelt Gantt-sávok és mérföldkövek | [06-interactive-timeline.png](docs/portfolio/06-interactive-timeline.png) |
| Mérnöki épületillusztráció | Interaktív 6 rétegű axonometrikus SVG-ábra | [07-engineering-diagram.png](docs/portfolio/07-engineering-diagram.png) |
| Ajánlatkérési folyamat | 8 lépéses B2B varázsló adatbeviteli nézete | [08-quote-workflow.png](docs/portfolio/08-quote-workflow.png) |
| Ajánlatkérési összesítés | Összesítő + determinisztikus előkészítési modul | [09-quote-summary.png](docs/portfolio/09-quote-summary.png) |
| Mobilos főoldal | Reszponzív mobilos kompozíció (390 px) | [10-mobile-home.png](docs/portfolio/10-mobile-home.png) |
| Mobilos projektoldal | Vízszintes görgetés nélküli esettanulmány mobilon | [11-mobile-project.png](docs/portfolio/11-mobile-project.png) |

---

## 1. Projektbemutatás

A **FORGE Engineering** egy nagy értékű ipari, logisztikai, kereskedelmi és városi beruházásokra fókuszáló fiktív B2B építőipari és mérnöki vállalat teljes körű, kétnyelvű (`/hu` és `/en`) webes referenciarendszere.

A projekt célja a komplex üzleti és műszaki felületek – például összetett szűréssel ellátott referencia-katalógusok, adatvezérelt projektidővonalak, interaktív műszaki diagramok és többlépéses ajánlatkérési rendszerek – magas színvonalú Nuxt + Vue 3 alapú bemutatása.

## 2. Márkaidentitás

- **Márkanév:** FORGE Engineering
- **Szlogen (HU):** *Precízen építve. A jövőre tervezve.*
- **Szlogen (EN):** *Built with precision. Engineered for tomorrow.*
- **Alapértékek:** mérnöki precizitás, strukturált gondolkodás, műszaki átláthatóság, szakági koordináció és fegyelmezett végrehajtás.
- **Tudatos korlátozások:** nem szerepelnek kitalált szakmai díjak, hamis ISO/BREEAM/LEED tanúsítványok, ügyféllogók, működési évek, statisztikai biztonsági mutatók vagy valós személyekhez társított jogosultságok.

## 3. Designkoncepció

A vizuális rendszer a svájci tipográfiai rácsokat, a brutalista betonarchitektúrát és a műszaki dokumentációk jelölésrendszerét ötvözi:

- **Elsődleges sötét háttér:** `#17191C`
- **Másodlagos sötét háttér:** `#22252A`
- **Világos betonháttér:** `#F1F1ED` / `#D4D5D0`
- **Elsődleges sötét / világos szöveg:** `#181A1D` / `#F5F5F2`
- **Kiemelő narancssárga:** `#FF641E`
- **Elválasztóvonalak:** `#383D43`
- **Tipográfia:** Helyileg csomagolt `@fontsource/barlow-condensed` (címsorok), `@fontsource/ibm-plex-sans` (törzsszöveg) és `@fontsource/ibm-plex-mono` (kódok, műszaki adatok, táblázatos számok).

## 4. Technológiai stack

- **Keretrendszer:** Nuxt 4 (`^4.7.1`), Vue 3 Composition API (`<script setup lang="ts">`)
- **Nyelv és validáció:** TypeScript (`strict: true`), Zod (`^4.3.5`)
- **Stílusrendszer:** Tailwind CSS v4 (`@tailwindcss/vite`) + egyedi CSS designrendszer (`app/assets/css/main.css`)
- **Állapotkezelés és segédek:** Pinia (`@pinia/nuxt`), VueUse (`@vueuse/nuxt`), GSAP (`^3.15.1` dinamikus importtal), Lucide Icons (`@lucide/vue`)
- **Többnyelvűség és média:** `@nuxtjs/i18n` (`^10.7.0`), `@nuxt/image` (`^2.2.1`) + `sharp` reszponzív WebP-generálás
- **Minőségbiztosítás és tesztelés:** ESLint 10 (`@nuxt/eslint`), Vitest, Playwright, `@axe-core/playwright`, GitHub Actions CI (`0` ismert `npm audit` sérülékenység)

## 5. Funkciók és oldaltérkép

Minden oldal elérhető `/hu` és `/en` útvonalon, kontextust és szűrési query paramétereket megőrző nyelvváltóval:

- `/` -> átirányítás `/hu`-ra, `/hu` és `/en` – Főoldal (Hero, 4 pillér, 6 kiemelt projekt, blueprint szemlélet, 7 lépéses életciklus, iparágak, záró CTA)
- `/services` és `/services/[slug]` – 8 részletes mérnöki/kivitelezési szolgáltatás GYIK-kal és kapcsolódó projektekkel
- `/projects` – 12 projektből álló referencia-katalógus kereséssel, 8 szűrővel, 5 rendezési móddal, rács/jegyzék nézettel és megosztható URL-ekkel
- `/projects/[slug]` – Részletes esettanulmányok műszaki adatlappal, kihívásokkal, interaktív Gantt-idővonallal és lightbox galériával
- `/engineering` – 9 mérnöki kompetencia + interaktív 6 rétegű axonometrikus SVG épületmodell
- `/process` – 8 fázisú kivitelezési folyamat interaktív ugró-navigációval
- `/sustainability` – Életciklus-szemlélet és anyaghasználati elvek (kitalált mérőszámok nélkül)
- `/about` – Vállalati koncepció és értékrend
- `/team` – 6 fiktív vezetői/mérnöki profil monogrammal
- `/careers` – 6 mintaállás kereséssel és szűréssel, `noindex` tiltással és adatgyűjtés nélküli jelentkezési demóval
- `/insights` és `/insights/[slug]` – 6 kétnyelvű szakmai magazin cikk
- `/request-quote` – 8 lépéses B2B ajánlatkérési rendszer + interaktív előkészítési összesítő modul
- `/contact` – Fiktív vállalati központ és helyben maradó demonstrációs űrlap

## 6. Nuxt és Vue architektúra

```text
app/
├── assets/css/        # Designrendszer tokenek és komponens-osztályok
├── components/
│   ├── engineering/   # BuildingAxonometricDiagram.vue
│   ├── gallery/       # ProjectGallery.vue (lightbox + swipe)
│   ├── layout/        # ForgeHeader.vue, ForgeFooter.vue
│   ├── projects/      # ProjectCard.vue, ProjectRegisterTable.vue
│   ├── quote/         # QuoteWizard.vue, ReadinessSummaryPanel.vue
│   ├── timeline/      # ProjectInteractiveTimeline.vue
│   └── ui/            # ForgeSectionHeader.vue, ForgeStatusBadge.vue, ForgeDemoBanner.vue
├── composables/       # useForgeSeo.ts, useForgeMotion.ts
├── config/            # site.ts (központi demonstrációs konfiguráció)
├── content/           # Strukturált TypeScript adatfájlok és validateContentConsistency()
├── layouts/           # default.vue
├── pages/             # Összes kétnyelvű oldal
├── stores/            # quote.ts (8 lépéses ajánlatkérési Pinia store)
├── types/             # domain.ts, quote.ts
└── utils/             # Tiszta, tesztelhető üzleti függvények (projectFilter, timeline, quoteValidation, readinessAssessment, formatting)
i18n/locales/          # hu.json, en.json
server/routes/         # Dinamikus sitemap.xml és környezeti változótól függő robots.txt
tests/                 # Vitest unit tesztek
e2e/                   # Playwright + axe-core E2E tesztek
```

### Composition API és composables használata

- Minden komponens és oldal `<script setup lang="ts">` szintaxissal készül.
- A lokális UI-állapotok (galéria aktív indexe, idővonal nézetváltás, szűrők) Vue `ref` és `computed` alapúak; a Pinia (`useQuoteStore`) kizárólag a több alkomponens között megosztott 8 lépéses ajánlatkérési folyamatnál kerül bevetésre.
- A `useForgeSeo` kezeli a canonical, `hreflang`, Open Graph és `noindex` metaadatokat, a `useForgeMotion` pedig SSR-biztos `gsap.context()` takarítással és `prefers-reduced-motion` figyelembevételével futtatja a megjelenési animációkat.

## 7. Projektadatmodell, idővonal és SVG-diagram működése

- **Adatmodell:** A projektek és szolgáltatások között stabil azonosítókra (`srv-*`, `prj-*`) épülő több-több kapcsolat áll fenn. A `validateContentConsistency()` függvény automatikusan ellenőrzi az egyedi azonosítókat, slugokat, képhivatkozásokat, pozitív alapterületeket és fázishatárokat.
- **Projektidővonal (`ProjectInteractiveTimeline.vue`):** A `calculatePhasePositions()` és `calculateMilestonePositions()` tiszta függvények minden sáv `leftPercent` és `widthPercent` értékét dinamikusan számolják ki a `startMonth`, `durationMonths` és `totalMonths` mezőkből. Mobilon vízszintes görgetés nélküli függőleges nézetre vált, és táblázatos szöveges alternatívát is biztosít.
- **Axonometrikus épületdiagram (`BuildingAxonometricDiagram.vue`):** 6 külön csoportba rendezett SVG-réteget (`foundation`, `structure`, `facade`, `roof`, `mep`, `electrical`) tartalmaz, amelyek kattintással és billentyűzettel (`Tab`, `Enter`, `Space`, nyílgombok) egyaránt kiemelhetők, miközben a részletező panel frissül.

## 8. Ajánlatkérési folyamat és előkészítési összesítő

A `/request-quote` oldal nyolc lépésen vezeti végig a felhasználót:

1. Projekttípus (függő mező-logikával, pl. felújítás esetén automatikus státusz- és szolgáltatásigazítással)
2. Igényelt szolgáltatások (URL-ből előválasztható)
3. Projektadatok (numerikus alapterület- és időszak-validációval)
4. Előkészítettségi szint (választáshoz igazodó tájékoztatással)
5. Demonstrációs dokumentumkezelés (drag & drop, típus-/méret-/duplikáció-validáció, beépített mintadokumentumok)
6. Kapcsolattartási adatok (egy kattintásos mintaadat-kitöltéssel)
7. Összesítés közvetlen visszalépési lehetőséggel minden korábbi lépésre
8. Demonstrációs visszaigazolás (az adatok teljes törlésével)

A jobb oldali `ReadinessSummaryPanel` a `buildReadinessAssessment()` determinisztikus szabálymotor segítségével valós időben számítja ki a méretkategóriát, a következő projektfázis-folyamatábrát és az ajánlott előkészítési dokumentumokat.

## 9. Helyi indítás és fejlesztés

```bash
# 1. Függőségek reprodukálható telepítése
npm ci

# 2. Fejlesztői szerver indítása
npm run dev

# 3. Típusellenőrzés, ESLint és unit tesztek
npm run typecheck
npm run lint
npm run test:unit

# 4. Production build és E2E + axe-core tesztek
npm run build
npm run test:e2e
```

## 10. Új projekt vagy szolgáltatás hozzáadása

- **Új projekt:** Adjon hozzá egy új `Project` objektumot az `app/content/projects/part2.ts` fájlhoz egyedi `id`, `code`, `slug` értékekkel és érvényes `/images/...` elérési utakkal. A projekt automatikusan megjelenik a katalógusban, a kapcsolódó szolgáltatásoldalakon, saját esettanulmány-oldalán, a kapcsolódó projektek ajánlójában és a `/sitemap.xml` kimenetben.
- **Új szolgáltatás:** Vegyen fel új `Service` elemet az `app/content/services/index.ts` tömbjébe, majd ellenőrizze az integritást a `npm run test:unit` paranccsal.
- **Fordítások:** A felületi szövegek az `i18n/locales/hu.json` és `i18n/locales/en.json` fájlokban, a tartalmi rekordok pedig közvetlenül a kétnyelvű TypeScript-objektumokban (`{ hu, en }`) kezelhetők.

## 11. Képek forrásai és vizuális állapot

A projektben használt vizuális anyagok helyben tároltak (`public/images/`), és a `scripts/optimize-images.mjs` szkripttel (`sharp`) progresszív JPEG-re optimalizáltak, majd `@nuxt/image` (`/_ipx/`) segítségével reszponzív WebP változatokban szolgálódnak ki:

- **23 egyedi generált építészeti, belső téri és kivitelezési fotó (`.jpg`):**
  - *Hero és tervezőiroda (2 db):* `forge-hero-steel.jpg`, `forge-studio-engineering.jpg`.
  - *Mind a 12 referencia-projekt egyedi borítófotója (12 db):* `vector-logistics-cover.jpg`, `atlas-industrial-cover.jpg`, `meridian-campus-cover.jpg`, `northline-distribution-cover.jpg`, `horizon-residential-cover.jpg`, `foundry-04-cover.jpg`, `gridworks-facility-cover.jpg`, `axis-commercial-cover.jpg`, `silverline-manufacturing-cover.jpg`, `terracon-research-cover.jpg`, `dockside-logistics-cover.jpg`, `urban-core-retrofit-cover.jpg`.
  - *Belső téri, kivitelezési és szerkezeti részletfotók (9 db):* `interior-highbay-truss.jpg`, `interior-crane-bay.jpg`, `interior-logistics-docks.jpg`, `interior-office-concrete.jpg`, `interior-research-lab.jpg`, `construction-steel-erection.jpg`, `construction-substructure.jpg`, `detail-facade-curtainwall.jpg`, `detail-mep-corridor.jpg`.
- **5 egyedi építészeti nézet- és metszetrajz (`.svg`):** `meridian-campus-elevation.svg`, `northline-distribution-elevation.svg`, `axis-commercial-elevation.svg`, `silverline-manufacturing-elevation.svg`, `terracon-research-elevation.svg` (a projektgalériák kiegészítő műszaki rajzlemezei).
- **4 műszaki csomóponti rajzlemez (`.svg`):** `truss-connection-detail.svg`, `industrial-slab-joint.svg`, `mep-corridor-section.svg`, `curtainwall-thermal-node.svg`.
- **6 csapatprofil-monogram:** Az `app/pages/team.vue` oldalon ipari monogram-panelek szerepelnek valós személyek vagy portrék helyett.

## 12. Mérési eredmények (Lighthouse – `/hu` főoldal)

Helyi `node .output/server/index.mjs` produkciós szerveren (`http://127.0.0.1:3147/hu`) futtatott Lighthouse-mérések:

| Nézet | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Asztali (Desktop) | **99** | **100** | **100** | **69**\* | 0.4 s | 1.0 s | 0.024 |
| Mobilos (Mobile) | **85** | **100** | **100** | **69**\* | 1.0 s | 4.4 s | 0 |

\* *Megjegyzés a SEO-értékhez:* A `69`-es SEO-pontszám kizárólag a demonstrációs jelleg miatti szándékos `noindex, nofollow` és `Disallow: /` (`is-crawlable`) tiltás következménye. A mobilos LCP értéke a helyi HTTP/1.1 szerver szimulált 4G fojtása alatt mérve alakult ki.

## 13. Vercel- és Netlify-deploy

A projekt külső adatbázis és fizetős szolgáltatás nélkül, ingyenesen telepíthető:

- **Környezeti változók (fontos):** Telepítéskor **mindenképpen állítsa be a `NUXT_PUBLIC_SITE_URL` változót a tényleges éles domainre** (pl. `https://forge-demo.vercel.app` vagy `https://forge-demo.netlify.app`), különben a canonical, Open Graph, `hreflang` és `sitemap.xml` URL-ek az alapértelmezett példa-domainre (`https://forge-engineering.example.com`) mutatnak. Az indexelés tiltásához hagyja a `NUXT_PUBLIC_ALLOW_INDEXING=false` értéken.
- **Netlify:** A repó tartalmazza a `netlify.toml` konfigurációt (`npm run generate`, publish könyvtár: `.output/public`).
- **Vercel:** Csatlakoztassa a repót a Vercel Nuxt presetjével (`nuxt build` vagy statikus `nuxt generate`), és adja meg a fenti környezeti változókat (`.env.example`).

## 14. Demonstrációs korlátozások

- Az ajánlatkérési, kapcsolatfelvételi és karrieroldali űrlapok nem küldenek adatot külső szerverre és nem tárolnak személyes adatokat.
- A fiktív vállalat nem nyújt valós mérnöki tervezési, statikai vagy kivitelezési szolgáltatást.
- Az indexelés alapértelmezetten tiltott (`noindex, nofollow` és `Disallow: /`), amely a `NUXT_PUBLIC_ALLOW_INDEXING` környezeti változóval szabályozható.

## 15. Live quotation system (optional)

See [live inquiry setup](docs/quote-inquiries-setup.md) for the Supabase database, private documents and staff dashboard. The default configuration retains demo mode without transmitting data.

## 16. Ügyfélátadás és élesítés

- [Ügyfél előtti fejlesztési checklist](docs/production-readiness-checklist.md) — a valódi ügyfél nélkül elvégezhető teendők.
- [Élesítési és ügyfélátadási kézikönyv, 1.1 (irányadó, szerkeszthető forrás)](docs/FORGE_Elesitesi_es_Ugyfelatadasi_Kezikonyv.md) — az ügyfélfüggő és az átadás utáni munkák. A [PDF](docs/FORGE_Elesitesi_es_Ugyfelatadasi_Kezikonyv.pdf) a korábbi változat, amíg az új render feltöltése be nem fejeződik.
- PDF újragenerálása: `python scripts/render-launch-manual.py` (Python 3 + ReportLab).
