import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

/**
 * A ténylegesen renderelt alkalmazásból elkészíti a 11 portfólió-képernyőképet a docs/portfolio mappába.
 */
const baseUrl = process.env.PORTFOLIO_BASE_URL || 'http://127.0.0.1:3000'
const outDir = resolve(process.cwd(), 'docs/portfolio')
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  headless: true,
  channel: process.env.CI ? undefined : 'chrome',
})

try {
  // Asztali nézet (1440x900)
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  })
  const page = await desktopContext.newPage()

  // 1 & 2. Asztali főoldal (fejléc + hero és teljes oldal)
  await page.goto(`${baseUrl}/hu`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.screenshot({ path: resolve(outDir, '01-desktop-home-hero.png'), fullPage: false })
  await page.screenshot({ path: resolve(outDir, '02-desktop-home-full.png'), fullPage: true })

  // 3. Projektkatalógus rácsnézet
  await page.goto(`${baseUrl}/hu/projects`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: resolve(outDir, '03-projects-catalog.png'), fullPage: false })

  // 4. Projekt listanézete (mérnöki jegyzék)
  await page.getByRole('button', { name: /Mérnöki jegyzék/i }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(outDir, '04-projects-list.png'), fullPage: false })

  // 5. Projekt esettanulmánya
  await page.goto(`${baseUrl}/hu/projects/vector-logistics-hub`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: resolve(outDir, '05-project-case-study.png'), fullPage: false })

  // 6. Interaktív projektidővonal
  const timelineHeading = page.locator('h2', { hasText: /Interaktív projektidővonal/i })
  await timelineHeading.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(outDir, '06-interactive-timeline.png'), fullPage: false })

  // 7. Mérnöki épületillusztráció
  await page.goto(`${baseUrl}/hu/engineering`, { waitUntil: 'networkidle' })
  await page.locator('#axon-layer-btn-mep').click()
  const diagramEl = page.locator('#axon-layer-btn-foundation').locator('..').locator('..')
  await diagramEl.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(outDir, '07-engineering-diagram.png'), fullPage: false })

  // 8. Ajánlatkérési folyamat (3. lépés nézet)
  await page.goto(`${baseUrl}/hu/request-quote`, { waitUntil: 'networkidle' })
  await page.getByRole('radio', { name: /Logisztikai központ/i }).click()
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.getByRole('checkbox', { name: /Generálkivitelezés/i }).click()
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.fill('#quote-location', 'Győr – Nyugat-Dunántúl')
  await page.fill('#quote-floor-area', '24000')
  await page.fill('#quote-site-area', '52000')
  await page.selectOption('#quote-current-status', 'site_selected')
  await page.fill('#quote-start-month', '2027-03')
  await page.fill('#quote-end-month', '2028-06')
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(outDir, '08-quote-workflow.png'), fullPage: false })

  // 9. Ajánlatkérési összesítés (7. lépés + Előkészítési összesítő)
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.getByRole('radio', { name: /Koncepcióterv rendelkezésre áll/i }).click()
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.getByRole('button', { name: /FORGE_Demo_Site_Layout\.pdf/i }).click()
  await page.getByRole('button', { name: /FORGE_Demo_BIM_Coordination\.ifc/i }).click()
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.getByRole('button', { name: /Mintaadatok automatikus kitöltése/i }).click()
  await page.getByRole('button', { name: /Tovább a következő lépésre/i }).click()
  await page.waitForTimeout(350)
  await page.screenshot({ path: resolve(outDir, '09-quote-summary.png'), fullPage: false })

  await desktopContext.close()

  // Mobilos nézet (390x844)
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  })
  const mPage = await mobileContext.newPage()

  // 10. Mobilos főoldal
  await mPage.goto(`${baseUrl}/hu`, { waitUntil: 'networkidle' })
  await mPage.waitForTimeout(400)
  await mPage.screenshot({ path: resolve(outDir, '10-mobile-home.png'), fullPage: false })

  // 11. Mobilos projektoldal
  await mPage.goto(`${baseUrl}/hu/projects/vector-logistics-hub`, { waitUntil: 'networkidle' })
  await mPage.waitForTimeout(400)
  await mPage.screenshot({ path: resolve(outDir, '11-mobile-project.png'), fullPage: false })

  await mobileContext.close()
  console.log('Captured all 11 portfolio screenshots into docs/portfolio')
} finally {
  await browser.close()
}
