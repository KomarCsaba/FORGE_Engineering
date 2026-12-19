# FORGE Engineering — Élesítési és ügyfélátadási kézikönyv

**DOC-GO-LIVE-01 | 1.1 | 2026. december 19. | Ellenőrzött kódverzió: `8c2269c`**

## Átállási terv egy pillantásra

A FORGE Engineering egy működő B2B portfólió-sablon: Nuxt 4, Supabase és Vercel. Az alkalmazás alapértelmezett kapcsolói biztonságos demó módra vannak állítva. Beépített képességek: többnyelvű publikus oldalak, ajánlatkérés, kapcsolatfelvétel, karrier, privát dokumentumok, hét szerepkörös MFA-védett admin, értesítési outbox, adatkérelmek, CMS, SEO és PII-mentes analitika. A kártevővizsgálat, az éles megőrzési szabályok és az ügyfélfüggő szolgáltatások ellenőrzése külön kapu; a kód megléte nem bizonyít éles megfelelőséget.

**Használat:** Először zárd le az [ügyfél előtti fejlesztési checklistet](production-readiness-checklist.md). Ügyfelenként haladj M0-tól M7-ig, ne ugorj át kaput. Az utolsó oldalon dokumentáld az elfogadást. A P0 kapu valódi adatgyűjtés előtt kötelező, a P1 a nyilvános indulás előtt; M7 a fenntartás.

| Mérföldkő | Ki vezeti? | Kimenet |
|---|---|---|
| M0 — Ügyfélátvétel | Ügyfél, fejlesztő, jogi felelős | Jóváhagyott igények, tulajdon, költség (P0) |
| M1 — Környezet | Fejlesztő | Izolált teszt és ügyfélkörnyezet, titkok (P0) |
| M2 — DB/Auth | Fejlesztő, üzemeltető | Migráció, MFA, mentés/visszaállítás (P0) |
| M3 — Tartalom/CMS | Szerkesztő, ügyfél | Valós, jóváhagyott kétnyelvű tartalom (P1) |
| M4 — Biztonság és email | Fejlesztő, adatvédelmi és üzemeltetési felelős | Vizsgálat, retention, értesítési és cron tesztek (P0/P1) |
| M5 — Elfogadás | Ügyfél, fejlesztő | UAT, monitoring, dokumentáció, go/no-go (P0/P1) |
| M6 — Go-live | Ügyfél döntéshozó, fejlesztő | Biztonságos élesítés, smoke-test, átadás (P0/P1) |
| M7 — Üzemeltetés | Ügyfél és kijelölt szolgáltató | Fenntartási és felülvizsgálati folyamat |

**Három szabály:** (1) A fejlesztői stagingben csak mesterséges, ártalmatlan tesztadat és tesztfiók legyen. (2) Ügyfél-jóváhagyás, biztonsági kapuk és visszaállítási terv nélkül nincs éles adatgyűjtés. (3) Titkokat csak védett titoktárban tarts; a noindex nem hozzáférés-védelem és a fájlszignatúra nem kártevővizsgálat.

## M0 — Ügyfélátvétel, felelősség és engedélyek

**Felelős:** ügyfél döntéshozója + átadást végző fejlesztő. **Kimenet:** írásban jóváhagyott indulási specifikáció.

1. Rögzítsd a céges nevet, székhelyet, adószámot, elérhetőségeket, domainnevet, arculatot, szolgáltatásokat, referenciákat és valós álláshirdetéseket. Csak engedélyezett képet, rajzot, személyes adatot és igazolható állítást használj.
2. Kérd az illetékes adatvédelmi/jogi felelős jóváhagyását: adatkezelési célok, jogalapok, adattípusok, hozzáférések, megőrzési határidők, kivételek, adatkezelési és jelentkezési tájékoztatók (HU/EN), adatkezelői és adatfeldolgozói felelősség, adattovábbítás, érintetti kérelmek és incidenskezelés. A sablon nem minősül jogi megfelelőségi igazolásnak.
3. Döntsön az ügyfél a dokumentumformátumokról és a jelenlegi 10 MB / 5 fájl korlátról, a bizalmas anyagokra vonatkozó szabályokról, az esetleges külön nagy CAD/BIM átadási csatornáról, valamint a kapcsolatfelvételi és HR státuszokról és válaszidőkről.
4. Adott ügyfél saját vagy ellenőrzött szervezeti fiókjaiban hozd létre vagy rendeld hozzá a GitHub, Vercel, Supabase, domain/DNS, email és mentési erőforrásokat. Ne használd új ügyfélhez automatikusan a jelenlegi FORGE demóadatbázist. Válasszatok adatközpontot, szolgáltatói csomagot, forgalmi és költségkorlátokat, naplózást és biztonsági szolgáltatásokat. Fizetős megrendeléshez külön ügyfélengedély szükséges.
5. Jelölj ki legalább egy ügyfél-adminisztrátort, helyettesítőt, lead-felelőst, adatvédelmi és incidensfelelőst, valamint üzemeltetési kontaktot.

**Kapunyitás:** jóváhagyás, tulajdonosi hozzáférés és költségkeret rögzítve. Enélkül kizárólag szintetikus fejlesztői tesztek.

## M1 — Környezetek és titkok

A fejlesztői/staging és az ügyfél éles környezete legyen elkülönítve: külön Supabase-projekt, kulcsok, fiókok, storage, ütemező és teszt email-címek. A meglévő `forge-engineering-staging` csak ellenőrzés után használandó, és csak mesterséges adatokhoz. Hozd létre az ügyfél Vercel projektjét a GitHub-repó csatlakoztatásával; a dinamikus funkciókhoz Nuxt production build (`npm ci`, `npm run build`) szükséges, nem statikus `generate`. A Vercel Project → Settings → Environment Variables alatt a Preview és Production hatókört külön válaszd ki. A Supabase Dashboard Connect / API Keys felületén az adott projekt URL-jét, publishable és server secret kulcsát ellenőrizd. Az ügyfél indulás előtti környezete hozzáférésvédett legyen (Vercel Deployment Protection vagy megfelelő alternatíva); a `noindex` önmagában nem hozzáférés-védelem. A production és Preview változókat külön állítsd be; változtatás után telepíts újra, és ellenőrizd a tényleges célkörnyezetet.

### Pontos változónevek (a repo `.env.example` alapján)

| Név | Staging | Zárt ügyfél-előkészítés / éles |
|---|---|---|
| `NUXT_PUBLIC_SITE_URL` | Saját stabil teszt HTTPS URL | Ügyfél kanonikus HTTPS URL-je |
| `NUXT_PUBLIC_ALLOW_INDEXING` | `false` | `false`, csak M6 végén `true` |
| `NUXT_PUBLIC_REAL_COMPANY_MODE` | `false` | `false`, csak ellenőrzött valódi tartalommal `true` |
| `NUXT_PUBLIC_INQUIRIES_ENABLED` | Teszthez `true` | Kezdetben `false`, M6-ban jóváhagyással |
| `NUXT_PUBLIC_CONTACT_ENABLED` | Teszthez `true` | Kezdetben `false`, M6-ban jóváhagyással |
| `NUXT_PUBLIC_CAREERS_ENABLED` | Teszthez `true` | Kezdetben `false`, M6-ban jóváhagyással; csak valós állásokhoz |
| `NUXT_PUBLIC_CMS_ENABLED` | Importhoz és próbához `true` | Importhoz és jóváhagyáshoz `true` |
| `NUXT_PUBLIC_MAINTENANCE_MODE` | Hibapróbához kapcsolható | Normál üzemben `false` |
| `NUXT_SUPABASE_URL` | Staging projekt URL | Ügyfél projekt URL |
| `NUXT_SUPABASE_PUBLISHABLE_KEY` | Staging publishable key | Ügyfél publishable key |
| `NUXT_SUPABASE_SECRET_KEY` | Staging szerveroldali secret | Ügyfél szerveroldali secret |
| `NUXT_INQUIRY_RATE_LIMIT_SECRET` | Egyedi, véletlen ≥32 karakter | Másik, egyedi ≥32 karakter |
| `NUXT_STAFF_AUTH_ORIGIN` | Pontos HTTPS origin, útvonal nélkül | Pontos ügyfél HTTPS origin, útvonal nélkül |
| `NUXT_STAFF_EMAIL_ENABLED` | Alapból `false`, izolált email-teszthez `true` | Ellenőrzött Auth SMTP után `true` |
| `NUXT_EMAIL_ENABLED` | Alapból `false`, izolált email-teszthez `true` | M4 email- és ütemezőtesztek után `true` |
| `NUXT_SMTP_HOST` | Teszt SMTP | Jóváhagyott szolgáltató |
| `NUXT_SMTP_PORT` | Teszt port | Szolgáltató szerint 465 / 587 |
| `NUXT_SMTP_USER` | Teszt felhasználó | Ügyfél SMTP felhasználó |
| `NUXT_SMTP_PASSWORD` | Teszt titok | Ügyfél SMTP titok |
| `NUXT_EMAIL_FROM` | Teszt feladó | Igazolt céges feladó |
| `NUXT_EMAIL_REPLY_TO` | Teszt válaszcím | Felügyelt céges cím |
| `CRON_SECRET` | Egyedi, véletlen ≥32 karakter | Másik, egyedi ≥32 karakter |

A két egyedi véletlen titok generálásához (környezetenként külön, biztonságos terminálban):

~~~bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
# Ismételd meg a másik kulcshoz; ne másold a kimenetet dokumentumba.
~~~

A secret, jelszó és ütemezőkulcs kizárólag védett környezeti változó/titoktár. Ne kerüljön a repóba, PDF-be, képernyőképbe, logba vagy átadási jegyzőkönyvbe. Ne másold a production kulcsokat Preview-ba.

**Kapunyitás:** két izolált környezet, forrásverzió, projektazonosítók, cél-URL és biztonságos hozzáférés ellenőrizve. Titkok helyett csak meglétüket és tárolási helyüket dokumentáld.

## M2 — Supabase, Auth, mentés

### 2.1 Migrációk

A repo `supabase/migrations/` könyvtára az irányadó; minden kiadáskor az aktuális fájlokat és a távoli migrációtörténetet hasonlítsd össze.

1. Ellenőrizd az ügyfél projektazonosítóját a Supabase dashboardon. A repó gyökeréből, telepített Supabase CLI-vel (`supabase login`); a csúcsos zárójeles helyőrzőt cseréld a tényleges projektazonosítóra:

```bash
supabase link --project-ref <ELLENORZOTT_CEL_PROJEKT_REF>
supabase migration list
supabase db push --dry-run
# Csak a helyes cél és a várható hiányzó migrációk ellenőrzése után:
supabase db push
supabase migration list
```

2. Ha a távoli séma és migrációtörténet eltér (például régi SQL Editor futtatás miatt), állj meg; vesd össze a tényleges sémát a migrációkkal. Meglévő éles adat előtt készíts ellenőrzött mentést. Ne alkalmazz vakon `migration repair`-t vagy `db reset`-et távoli adatbázison.
3. Ellenőrizd a táblákat, RPC-ket, RLS-t és jogosultságokat. A `forge-inquiry-documents` **privát**, a `forge-media` a publikus CMS-képekhez **publikus**. Bizalmas dokumentum soha ne kerüljön az utóbbiba. Az anon hozzáférés ne listázhasson vagy tölthessen le privát fájlt.

### 2.2 Első admin és személyzet

A Supabase Dashboard → Authentication → Sign In / Providers alatt tiltsd le a nyilvános regisztrációt, engedélyezd a TOTP MFA-t, és ellenőrizd a JWT/munkamenet beállításokat (javasolt legfeljebb 3600 másodperces access token). Authentication → Users: hozz létre egy ellenőrzött felhasználót a célprojekten (ne megosztott admin jelszót), másold ki annak Auth UUID-ját. Először ellenőrizd a meglévő sort; új, igazolt adminhoz:

```sql
select user_id, role, active from public.forge_staff
where user_id = 'IDE_JON_AZ_AUTH_USER_UUID'::uuid;
-- Csak ha nincs ilyen sor és valóban jóváhagyott admin:
insert into public.forge_staff (user_id, role)
values ('IDE_JON_AZ_AUTH_USER_UUID'::uuid, 'admin');
```

A konfigurált és újratelepített alkalmazás (CMS legyen aktív, ha az ajánlatkérés még kikapcsolt) `/hu/admin` vagy `/en/admin` oldalán teszteld a belépést és TOTP-MFA-t. Admin, deaktivált, jogosulatlan és MFA nélküli hozzáférés külön negatív teszt. Állítsd be a megfelelő Auth munkamenet- és jelszavas védelmet; a szivárgott jelszó ellenőrzése csomagfüggő. Amennyiben nem elérhető, rögzítsd a jóváhagyott alternatív védelmet; ne tekintsd automatikusan teljesítettnek.

| Szerep | Hozzáférés röviden |
|---|---|
| `admin` | Teljes adminisztráció, adatkérelmek, személyzet, CMS |
| `sales` | Ajánlatok olvasása/frissítése, letöltés/export; kapcsolatok kezelése/export |
| `engineering` | Ajánlatok olvasása/frissítése és dokumentumletöltés |
| `hr` | Jelentkezések olvasása/frissítése, letöltés/export |
| `viewer` | Ajánlatok és kapcsolatok csak olvasása |
| `editor` | CMS-vázlat, média, előnézet |
| `publisher` | CMS-szerkesztés és közzététel/visszavonás/törlés |

A tényleges jogosultságot mindig a `app/types/staff.ts` és a szerveroldali ellenőrzések alapján teszteld. Csak az ügyfél jóváhagyott név szerinti felhasználóit hívd meg, egyéni MFA-val.

### 2.3 Mentés és visszaállítás

Egyezzetek meg a megengedett adatvesztésben (RPO), helyreállítási időben (RTO), megőrzésben és felelősben. Válasszatok csomagot vagy ütemezett, titkosított, hozzáférésvédett exportot. A DB mentés az adatbázist fedi le, **nem** a storage objektumok bájtjait. Külön mentsd mindkét bucket tartalmát, elérési útját és a helyreállításhoz szükséges metaadatokat; ellenőrizd az Auth felhasználók, szerepek, azonosító-kapcsolatok és migrációtörténet helyreállítási eljárását. Egy alapértelmezett CLI dump önmagában nem teljes mentési stratégia. Kulcsok visszaállítása/rotációja csak titoktárból.

Visszaállítás kizárólag elkülönített, védett célra (szintetikus próba a fejlesztői stagingben, valós mentés külön jogosult ügyfél-helyreállítási környezetben). Ellenőrizd sorok és fájlszámok, minták/hash-ek, Auth/hozzáférés, privát letöltés, egészségellenőrzés. Dokumentáld a dátumot, időtartamot, eredményt és eltérést. Soha ne írj felül élő adatbázist próbából.

**Kapunyitás:** alkalmazott migrációk, admin MFA, hozzáférési tesztek és sikeres mentés-visszaállítási próba dokumentálva.

## M3 — Valódi tartalom és CMS

1. Stagingben szintetikus tartalommal járd végig az egyszeri import, szerkesztés, előnézet, közzététel, slug változás, verzió-visszaállítás, kép feltöltés, valamint visszavonás lépéseit. Állítsd a `NUXT_PUBLIC_CMS_ENABLED=true` értéket, telepíts újra, majd `/hu/admin` → Content → Import the current site content. Az import mintaoldalakat közzé is tehet, így ügyfél-előkészítésben a hozzáférés-védelem legyen aktív.
2. Cseréld a statikus márka- és kapcsolati adatokat is, különösen `app/config/site.ts`, fordítások, layoutok, footer, `app/pages/privacy.vue`, alap képek, logó/favicon, meta/OG és strukturált adatok. A `NUXT_PUBLIC_REAL_COMPANY_MODE` nem cseréli ki automatikusan a tartalmat. Ellenőrizd az engineering, process, sustainability kódbeli oldalakat, a kapcsolati címet/koordinátákat/nyitvatartást, a szolgáltatásokat, GYIK-et, projektméreteket/mérföldköveket, csapatot, karriert és cikkeket. A képekhez add meg a kétnyelvű alt szöveget és a jogtulajdonosi creditet. Távolíts el mintaállásokat, kitalált referenciákat, fiktív elérhetőségeket, demó figyelmeztetéseket és állításokat; minden jóváhagyás nélkül álló tartalom maradjon visszavonva.
3. Az ügyfél védett előkészítő környezetében importáld és ellenőrizd a jóváhagyott publikus tartalmat mindkét nyelven. A publikus `forge-media` közvetlen URL-je nem bizalmas tároló, még védett alkalmazás esetén sem.
4. A `/hu/admin` → Staff management alatt oszd ki a tényleges szerepköröket. Képezd ki a szerkesztőt és publikálásra jogosult személyt; mindkét szerepkörrel próba, majd jóváhagyás.

**Kapunyitás:** tartalmi leltár, jóváhagyás, ellenőrzött HU/EN oldalak, valódi ügyfélfeladatkörök. Ügyfél nélkül ez a lépés szintetikus próbára korlátozódik.

## M4 — Értesítések, ütemezés, biztonság és adatmegőrzés

### 4.1 Email

- Az ügyfél választ ellenőrzött tranzakciós szolgáltatót és céges domaint, beállítja a szolgáltató által megadott SPF/DKIM/DMARC rekordokat és felügyelt válaszcímet. Külön azonosítók a teszt- és éles környezetnek.
- Supabase Dashboard → Authentication → Emails / SMTP Settings és URL Configuration (a menü neve verziófüggő). A Supabase Auth Custom SMTP szolgál meghívásra/jelszó-visszaállításra; állítsd be a Site URL-t és a pontos, engedélyezett `https://<domain>/forge-staff-auth` átirányítást. Ne használj éles környezetben tetszőleges wildcard átirányítást.
- Az alkalmazás SMTP-je az érdeklődők értesítését kezeli, lásd M1. A Staff management alatt jelöld be a staff értesítési címzettjeit/felelőseit. A hozzáférésvédett környezetben kapcsold be a két email-kapcsolót a konfiguráció ellenőrzéséhez, kizárólag ellenőrzött tesztcímzettekkel. Tesztelj mindkét nyelven ellenőrzött postafiókokkal: meghívó, elfogadás, jelszó-reset, lejárat, rossz redirect, új ajánlat/kapcsolat/jelentkezés, sikertelen SMTP, újrapróbálkozás, duplikáció elkerülése. Érzékeny fájlt vagy szükségtelen személyes adatot ne küldj emailben.
- Állítsd be a választott szolgáltató bounce/complaint webhookját és a riasztási folyamatot. Ez a konkrét szolgáltatói integráció még fejlesztési feladat: aláírás-ellenőrzés, visszajátszás/idempotencia-védelem, minimális/redaktált naplózás, tesztelt hibakezelés szükséges. A meglévő SMTP-hibakezelés nem helyettesíti.

### 4.2 Ütemezők

A jelenlegi `vercel.json` napi karbantartást deklarál 03:30 UTC-re. Az email-outbox külön ütemezést igényel. A kiválasztott Vercel-csomag és tényleges Schedules/Cron képességei szerint hozz létre GET ütemezéseket; ellenőrizd a futtatási limitet, kereskedelmi feltételeket, várható költséget és autentikációt. Példa: 10 percenkénti email-futtatás (`*/10 * * * *`), a jóváhagyott limit függvényében. Ne számíts arra, hogy egy konfiguráció feltöltése önmagában bizonyítja a végrehajtást.

| Útvonal | Ellenőrzés |
|---|---|
| `/api/forge/internal/maintenance` | Napi futás; lejárt, be nem küldött draft és árva fájl törlése; beküldött adatok megmaradnak |
| `/api/forge/internal/outbox` | Jóváhagyott gyakoriság, sorban álló teszt email újrapróbálása, hibajelzés |

Mindkettőnél `Authorization: Bearer <CRON_SECRET>` szükséges; hiányzó/hibás kulcsra 401. Kézi, jogosult tesztkérés után (például a lentiekben az előzetesen biztonságosan beállított környezeti változóval; titkot ne írj be a parancsba) ellenőrizd az **ütemező valódi első futását** és a redaktált logokat. A scheduler nem naplózhatja a titkot. Élesben a hibák felelősének értesítést kell kapnia.

~~~bash
curl --fail -H "Authorization: Bearer $CRON_SECRET" "$SITE_URL/api/forge/internal/maintenance"
curl --fail -H "Authorization: Bearer $CRON_SECRET" "$SITE_URL/api/forge/internal/outbox"
~~~

A példák Bash-kompatibilis környezetre vonatkoznak. Kizárólag ellenőrzött cél-URL és tesztadatok mellett futtasd, a maintenance törölheti a lejárt draftokat.

### 4.3 Feltöltés, visszaélés és megőrzés

- Hagyja jóvá az ügyfél a jelenlegi formátumokat (PDF, DWG, DXF, IFC, XLSX, DOCX, PNG, JPG) és a kártevőellenőrzés szolgáltatóját/saját üzemeltetését, valamint a nagy fájlok biztonságos alternatíváját. A fájlszignatúra-ellenőrzés nem vírusvizsgálat, az „unscanned” címke nem karantén.
- Kötelező kapu: fájl karantén/pending alapállapotban; csak sikeres clean vizsgálat után adható ki letöltési link. Fertőzött, hibás, időtúllépett vagy nem vizsgált fájl blokkolása, ellenőrzött újrapróbálás és riasztás. Ne engedélyezz megkerülhető közvetlen publikus elérést. A fejlesztői checklistben a vendorfüggetlen alap és tesztek, itt az ügyfél konkrét integrációja és elfogadása van.
- Tesztelj mesterséges, ártalmatlan tesztfájlokkal: szignatúra, típus, méret, darabszám, lejárat, karantén/engedélyezés, anon/rossz szerep tiltása, párhuzamos feltöltés, megszakítás, rate limit. A forgalom alapján döntsetek kiegészítő botvédelemről.
- A meglévő draft/árva-takarítás **nem** a beküldött adatok megőrzési szabálya. A jóváhagyott kategóriánkénti megőrzés, jogi megőrzési kivétel és adatkérelem-folyamat alapján állítsd be a tesztelt retention automatizálást. Először dry-run és mintavétel; jogosult jóváhagyás, törlés/letiltás hatása a fájlokra, exportokra és mentésekre. A mentési példányok kezelését külön rögzítsd. Javítási kérésekhez legyen felelős és eljárás. Az admin lookup/export/erase funkció használatát gyakoroljátok, törlés előtt ellenőrzött azonossággal és jogosultsággal.
- Az éles ügyfélkonfiguráció legyen független biztonsági vizsgálat tárgya; magas kockázatú nyitott hibával ne induljon el valódi adatgyűjtés.

**Kapunyitás:** sikeres email, ütemezés, scanner, megőrzési és biztonsági teszt az ügyfél választott konfigurációjában. Amíg ezek közül kritikus kapu hiányzik, az érintett publikus funkció marad kikapcsolva.

## M5 — Elfogadási teszt, megbízhatóság és átadás

1. Ellenőrizd a fejlesztői checklist lezárását. A tényleges kiadási commiton futtasd a repó CI-jét (typecheck, lint, unit/integration, E2E, akadálymentesség), és rögzítsd a futás eredményét. Kézi és teljesítményteszt is szükséges.
2. Zárt környezetben, **kizárólag szintetikus** ajánlat, CAD/PDF, kapcsolat és CV: HU/EN, admin státusz/jogosultság, ütközés, letöltés, export, visszaállítás, adatkérelem, levelezés, offline/hiba, telefon és billentyűzet/képernyőolvasó. Ugyanezt gyakorolja az ügyfél jogosult munkatársa. Valós ügyfél/álláspályázó adatai soha ne kerüljenek a fejlesztői stagingbe.
3. Mérd a válaszidőt és terhelhetőséget stagingben; a valós várható terhelést és dokumentummennyiséget az ügyfél konfigurációjával egyeztesd. Ellenőrizd a fő ügyfélutakat, CTA-kat, SLA-kat, különböző böngészőket, mobilhálózatot.
4. Monitoring: `/api/forge/health` HTTP 200 és `status: "ok"`, **`database: "ok"`** kell a live backendhez; a `not_configured` nem sikeres DB-ellenőrzés. A GitHub repo → Settings → Secrets and variables → Actions → Variables alatt állítsd be a workflow `SITE_URL` változóját, védett környezet esetén megfelelő monitorozást, riasztási címzetteket, log- és kapacitásfigyelést. Ellenőrizd a riasztást biztonságos tesztben. Rögzítsd a rollback commit/deployment azonosítóját és DB-séma kompatibilitását; Instant Rollback csak az alkalmazás verzióját állítja vissza, nem az adatbázist.
5. Ügyfél saját domain/HTTPS, canonical, hreflang, sitemap, robots, admin/privacy/auth/API/preview noindex ellenőrzése; valós cég Organization, Service, Article és tényleges JobPosting strukturált adatainak validálása (Google Rich Results Test / Schema Markup Validator). Search Console és releváns webmaster eszközök a domain tulajdonosával. Analitika csak az ügyfél jóváhagyott adatkezelési szabályai szerint; ellenőrizd, hogy események nem tartalmaznak PII-t, és az esetleg szükséges hozzájárulás működik.
6. Átadási csomag: forrásverzió, fióktulajdonosok és hozzáférés átadása biztonságosan, kiadási és visszaállítási runbook, adatkérelmek, szerkesztés, személyzet, dokumentumok, incidensek, monitorozás, üzemidő, mentés, támogatás. Ne küldj jelszavakat egyszerű emailben.

**Kapunyitás:** ügyfél által elfogadott UAT, rögzített fennmaradó kockázatok, írásos go/no-go. Kiadást blokkoló hiba esetén nincs nyilvános indulás.

## M6 — Élesítés sorrendben és visszavonási terv

| Sorrend | Művelet | Sikerfeltétel |
|---|---|---|
| 1 | Kiadási commit, mentés, migrációk ellenőrzése; domain HTTPS; zárt előkészítés | DB egészséges; kiadás visszaállítható |
| 2 | CMS aktív, valós jóváhagyott tartalom és `NUXT_PUBLIC_REAL_COMPANY_MODE=true`; indexelés és publikus űrlapok még kikapcsolva | Mindkét nyelv és cégadat ellenőrizve |
| 3 | Biztonsági, jogi, scanner, retention, levél és jogosultsági kapuk jóváhagyása | Nincs blokkoló hiány |
| 4 | Jóváhagyott űrlapok bekapcsolása védett környezetben, új deploy, szintetikus smoke | Valódi adat előtt minden út működik |
| 5 | Tesztrekordok elkülönítése/törlése ellenőrzött azonosítók szerint, mentés és jóváhagyás mellett; utolsó go/no-go | Nincs próbarekord az ügyfél élő munkasorában |
| 6 | Nyilvános hozzáférés megnyitása, majd `NUXT_PUBLIC_ALLOW_INDEXING=true` csak elfogadás után; új deploy | Anonymous smoke, HTTPS, robots/sitemap/canonical, privát útvonalak védelme rendben |
| 7 | Éles monitoring, ügyfél felelős értesítése, sitemap beküldés, analitika és valós Core Web Vitals ellenőrzés | Ügyfél átvétel, felügyelet aktív |

**Visszavonás:** incidensnél először állítsd le a veszélyeztetett adatgyűjtést. A maintenance mode az új draftokat tiltja, meglévő folyamatot engedhet befejezni; szükség esetén kapcsold ki az érintett inquiries/contact/careers kapcsolókat, telepíts újra, és teszteld a szerveroldali letiltást. Ha kell, korlátozd a teljes hozzáférést. Őrizd meg a bizonyítékokat, értesítsd a kijelölt felelőst, állíts vissza kompatibilis alkalmazásverziót. DB-visszaállítás nem automatikus; csak felelős jóváhagyásával, adatvesztési hatás felmérése és biztonságos mentés után. Ismételt indulás csak javítás + új smoke + jóváhagyás után.

## M7 — Az átadás utáni üzemeltetés (a fejlesztési checklistből kizárva)

Az ügyféllel állapodjatok meg időrendben és felelősökben: mentési és visszaállítási próbák; dependency és biztonsági frissítések; regresszió, jogosultságok és inaktív fiókok ellenőrzése; incidensek és kulcsrotáció; naplózás, kapacitás, költség, rate limit; tartalom, törött linkek, akadálymentesség, analitika, konverzió és valós teljesítmény; megőrzés, jogi és szolgáltatói felülvizsgálat. A forgalom és üzlet növekedésekor újratervezés.

Csak külön ügyféligény és specifikáció alapján: CRM/ERP/ATS integráció; ügyfélportál és per-client hozzáférés; nagy BIM/CAD átadás; projektkövetés; ajánlatgenerálás és jóváhagyás (nem automatikus kötelező ajánlat); új nyelvek, irodák és piacok.

## A fejlesztési fázisok ügyfélfüggő folytatása

A fejlesztési checklist 1–11. fázisa a szintetikus, ügyfél nélküli ellenőrzésre szűkül. Az eredeti 12. fázis opcionális üzleti bővítés. A következő megfeleltetés mutatja, hol található minden, ami az ügyfél érkezésétől függ.

| Korábbi fázis | Ügyfélfüggő feladat helye |
|---|---|
| 1–2 Funkciók, staff | M2, M5: valós személyzet, MFA, operatív UAT |
| 3 Értesítés | M0, M4: SMTP, DNS, címzettek, ütemezés, bounce, pipeline |
| 4 Dokumentum | M0, M4: limit, formátum, scanner, botvédelem |
| 5 Adatkezelés | M0, M2, M4: jogi jóváhagyás, megőrzés, Auth-védelem, audit |
| 6 Üzemeltetés | M0–M2, M5: csomagok, RPO/RTO, monitorozás, ügyfél recovery |
| 7 CMS | M3: valós tartalom, szerepkörök, publikálás |
| 8 UX | M5–M6: ügyfélút, válaszidő, éles teljesítmény |
| 9 SEO | M5–M6: domain, indexelés, Search Console, analitika |
| 10 Átadás | M0, M3, M5–M6: jóváhagyások, UAT, aktiválás |
| 11 Fenntartás | M7: ügyfél felelősei, ütemezés, felülvizsgálat |
| 12 Opcionális | M7: külön ügyféligény szerinti bővítés |

## Hivatkozások

- Repo: [operations.md](operations.md), [quote-inquiries-setup.md](quote-inquiries-setup.md), [security-review.md](security-review.md), [környezeti változók](../.env.example), [migrációk](../supabase/migrations/), [ütemezés](../vercel.json), [szerepkörök](../app/types/staff.ts).
- Supabase: [CLI](https://supabase.com/docs/reference/cli/introduction), [migrációk](https://supabase.com/docs/guides/deployment/database-migrations), [adatbázis-mentések](https://supabase.com/docs/guides/platform/backups), [CLI backup/restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), [Auth redirect URL-ek](https://supabase.com/docs/guides/auth/redirect-urls), [jelszavas biztonság](https://supabase.com/docs/guides/auth/password-security).
- Vercel: [deployment protection](https://vercel.com/docs/deployment-protection), [Schedules](https://vercel.com/docs/schedules), [Instant Rollback](https://vercel.com/docs/deployments/instant-rollback). A csomagok és limitek változhatnak: ügyfélinduláskor ellenőrizd az aktuális feltételeket.

## Ellenőrzési bizonyíték / átadási jegyzőkönyv (kitöltendő ügyfelenként)

Minden kapuhoz: **dátum – környezet – commit/deployment – végrehajtó – eredmény – bizonyíték hivatkozása – jóváhagyó – nyitott eltérés/határidő**. Titkokat, teljes személyes adatokat vagy bizalmas dokumentumokat ne csatolj.

| Kapu | Státusz | Jóváhagyó / bizonyíték |
|---|---|---|
| M0 Ügyfél, jogi, költség, tulajdon | Nyitott | |
| M1 Izolált környezetek | Nyitott | |
| M2 DB, Auth, backup/restore | Nyitott | |
| M3 Tartalom, CMS | Nyitott | |
| M4 Email, biztonság, retention | Nyitott | |
| M5 UAT, üzemeltetés, monitoring | Nyitott | |
| M6 Go-live, smoke, átadás | Nyitott | |
| M7 Fenntartási megállapodás | Nyitott | |

