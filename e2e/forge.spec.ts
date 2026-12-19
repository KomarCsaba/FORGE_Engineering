import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

/**
 * FORGE Engineering – teljes körű E2E és axe-core akadálymentességi tesztek.
 * Lefedi a navigációt, szűrést, esettanulmányokat, idővonalat, SVG ábrát, galériát,
 * teljes 8 lépéses ajánlatkérési folyamatot, nyelvváltást, mobilt, billentyűzetet és reduced motiont.
 */

test.describe('FORGE Engineering E2E & Accessibility', () => {
  test('01-03. Home page loads, navigation works, and service detail links to projects & quote', async ({ page, isMobile }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.goto('/hu')
    await expect(page.locator('h1')).toContainText('MI ÉPÍTJÜK A KÖVETKEZŐ LÉPÉST.')
    await expect(page.locator('footer')).toContainText('FORGE Engineering egy fiktív')

    // Nyitóképernyő -> Szolgáltatások (mobilon fiókmenün keresztül)
    if (isMobile) {
      await page.getByRole('button', { name: /Navigációs menü megnyitása/i }).click()
      await page.getByRole('dialog').locator('a[href="/hu/services"]').click()
    } else {
      await page.locator('header nav a[href="/hu/services"]').click()
    }
    await expect(page).toHaveURL(/\/hu\/services$/)
    await expect(page.locator('h1')).toBeVisible()

    // Első szolgáltatás részletes oldala
    await page.locator('a[href="/hu/services/general-contracting"]').first().click()
    await expect(page).toHaveURL(/\/hu\/services\/general-contracting$/)
    await expect(page.locator('h1')).toContainText('Generálkivitelezés')

    expect(consoleErrors).toEqual([])
  })

  test('04-07. Catalog search, complex filtering, sorting, view switch, and shareable URLs', async ({ page, isMobile }) => {
    await page.goto('/hu/projects', { waitUntil: 'networkidle' })
    await expect(page.locator('article')).toHaveCount(12)

    if (isMobile) {
      await page.getByRole('button', { name: /Szűrők és rendezés/i }).click()
    }

    // Szűrés iparágra + rendezés + listanézet
    await page.selectOption('#filter-industry', 'logistics')
    await expect(page.locator('article')).toHaveCount(3)

    await page.selectOption('#project-sort-select', 'area_asc')
    await page.getByRole('button', { name: /Mérnöki jegyzék/i }).click()
    await expect(page).toHaveURL(/industry=logistics/)
    await expect(page).toHaveURL(/sort=area_asc/)
    await expect(page).toHaveURL(/view=list/)

    // Megosztható URL újratöltése megőrzi a szűrt állapotot
    await page.reload()
    if (isMobile) {
      await expect(page.getByText(/Vector Logistics Hub/i).first()).toBeVisible()
    } else {
      await expect(page.locator('table tbody tr')).toHaveCount(3)
    }

    // Keresés
    await page.fill('#project-search-input', 'Vector')
    await expect(page.locator('a:visible', { hasText: /Vector Logistics Hub/i }).first()).toBeVisible()
    if (!isMobile) {
      await expect(page.locator('table tbody tr')).toHaveCount(1)
    }

    // Hibás URL-paraméterek biztonságos kezelése
    await page.goto('/hu/projects?industry=invalid_value&year=9999&sort=invalid')
    await expect(page.locator('article')).toHaveCount(12)
  })

  test('08-11. Project case study, interactive timeline, gallery & lightbox', async ({ page, isMobile }) => {
    await page.goto('/hu/projects/vector-logistics-hub')
    await expect(page.locator('h1')).toContainText('Vector Logistics Hub')

    // Interaktív projektidővonal – szöveges alternatíva és fázisválasztás
    if (!isMobile) {
      const secondPhaseBtn = page.locator('[id^="timeline-phase-btn-"]').nth(1)
      await secondPhaseBtn.click()
      await expect(secondPhaseBtn).toHaveAttribute('aria-selected', 'true')
    } else {
      await page.getByRole('button', { name: /PH-02/i }).click()
    }

    await page.getByRole('button', { name: /Szöveges alternatíva/i }).click()
    await expect(page.locator('table')).toBeVisible()

    // Galéria lightbox megnyitás, billentyűzetes lapozás, Escape bezárás
    await page.getByRole('button', { name: /Kép nagyítása/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('10. Interactive SVG axonometric building diagram layer selection & keyboard control', async ({ page }) => {
    await page.goto('/hu/engineering')
    const mepBtn = page.locator('#axon-layer-btn-mep')
    await mepBtn.click()
    await expect(mepBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('svg[role="group"]')).toContainText('SYS-05')

    await mepBtn.focus()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#axon-layer-btn-electrical')).toHaveAttribute('aria-pressed', 'true')
  })

  test('12-15. Full 8-step B2B quote workflow, back editing, invalid date check, sample docs & no external POST', async ({ page }) => {
    const externalRequests: string[] = []
    page.on('request', (req) => {
      const url = req.url()
      if (req.method() === 'POST' && !url.includes('127.0.0.1') && !url.includes('localhost')) {
        externalRequests.push(url)
      }
    })

    await page.goto('/hu/request-quote?service=industrial-halls')

    // 1. lépés – Projekttípus
    await page.getByRole('radio', { name: /Logisztikai központ/i }).click()
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 2. lépés – Szolgáltatás előre ki van választva URL-ből
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 3. lépés – Hibás dátum validáció tesztelése
    await page.fill('#quote-location', 'Győr')
    await page.fill('#quote-floor-area', '15000')
    await page.selectOption('#quote-current-status', 'site_selected')
    await page.fill('#quote-start-month', '2027-06')
    await page.fill('#quote-end-month', '2027-02')
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
    await expect(page.getByText(/tervezett kezdés után kell lennie/i)).toBeVisible()

    // Helyes dátum megadása
    await page.locator('#quote-end-month').locator('..').getByRole('button').click()
    await expect(page.locator('#quote-end-month-calendar')).toBeVisible()
    await page.getByRole('button', { name: 'Következő év' }).click()
    await page.getByRole('button', { name: 'április 2028' }).click()
    await expect(page.locator('#quote-end-month')).toHaveValue('2028-04')
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 4. lépés – Előkészítettség
    await page.getByRole('radio', { name: /Koncepcióterv rendelkezésre áll/i }).click()
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 5. lépés – Mintadokumentum hozzáadása és eltávolítása
    await page.getByRole('button', { name: /FORGE_Demo_Site_Layout\.pdf/i }).click()
    await page.getByRole('button', { name: /FORGE_Demo_BIM_Coordination\.ifc/i }).click()
    await expect(page.getByText(/Csatolt demonstrációs fájlok \(2\)/i)).toBeVisible()
    await page.getByRole('button', { name: /Eltávolítás/i }).first().click()
    await expect(page.getByText(/Csatolt demonstrációs fájlok \(1\)/i)).toBeVisible()
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 6. lépés – Mintaadat-kitöltés
    await page.getByRole('button', { name: /Mintaadatok automatikus kitöltése/i }).click()
    await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()

    // 7. lépés – Összesítés + visszalépés, érvénytelen adat átugrásának tiltása és módosítás ellenőrzése
    await page.getByRole('button', { name: /Szerkesztés/i }).nth(2).click()
    await page.fill('#quote-floor-area', '50')
    await page.getByRole('button', { name: /07.*Összesítés/i }).click()
    await expect(page.getByText(/legalább 100 m² legyen/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /03.*Projektadatok/i })).toHaveAttribute('aria-current', 'step')

    await page.fill('#quote-floor-area', '18500')
    await page.getByRole('button', { name: /07.*Összesítés/i }).click()
    await expect(page.getByText(/18\s?500 m²/)).toBeVisible()

    // 8. lépés – Demonstráció lezárása
    await page.getByRole('button', { name: /Demonstráció lezárása/i }).click()
    await expect(
      page.getByText('Az ajánlatkérési demonstráció sikeres. Valódi ajánlatkérés nem történt, az adatok nem kerültek továbbításra.'),
    ).toBeVisible()
    expect(externalRequests).toEqual([])
  })

  test('16. Language switcher preserves context and catalog query parameters', async ({ page }) => {
    await page.goto('/hu/projects?industry=logistics&view=list')
    await page.getByRole('link', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en\/projects\?industry=logistics&view=list/)
    await expect(page.locator('h1')).toContainText('ENGINEERING PROJECT CONCEPTS')
  })

  test('17-18. Mobile menu and responsive layout without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/hu')

    const overflowHome = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflowHome).toBe(false)

    await page.getByRole('button', { name: /Navigációs menü megnyitása/i }).click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await drawer.locator('a[href="/hu/projects"]').click()
    await expect(page).toHaveURL(/\/hu\/projects$/)

    const overflowProjects = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflowProjects).toBe(false)
  })

  test('19-21. Accessibility (axe-core WCAG 2.2 AA) & reduced motion support', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const routesToCheck = ['/hu', '/hu/projects', '/hu/engineering', '/hu/request-quote', '/en']
    for (const routeUrl of routesToCheck) {
      await page.goto(routeUrl)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()

      expect(results.violations, `Axe violations on ${routeUrl}`).toEqual([])
    }
  })
})
