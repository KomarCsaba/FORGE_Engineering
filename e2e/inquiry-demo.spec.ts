import { expect, test } from '@playwright/test'

test('default demo protects the staff dashboard and never enables live submission', async ({ page, request }) => {
  const response = await page.goto('/en/admin')
  expect(response?.ok()).toBe(true)
  await expect(page.getByRole('heading', { name: 'Inquiry management' })).toBeVisible()
  await expect(page.getByText('The live inquiry service has not been enabled.')).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  await expect(page.getByRole('button', { name: 'Sign in' })).toHaveCount(0)

  const admin = await request.get('/api/forge/admin/inquiries')
  expect(admin.status()).toBe(401)
  const badQuote = await request.post('/api/forge/inquiries', { data: { locale: 'en' } })
  expect(badQuote.status()).toBe(400)
  const quote = await request.post('/api/forge/inquiries', {
    data: {
      locale: 'en', acknowledged: true,
      selection: {
        projectType: 'logistics_hub', services: ['design'], location: 'Budapest',
        floorArea: 15000, siteArea: null, currentStatus: 'site_selected',
        plannedStart: '2027-06', targetCompletion: '2028-04',
        budgetBand: 'tier_2', readiness: 'concept_ready', documents: [],
        contact: {
          companyName: 'Fictional Test', contactName: 'Test User', role: 'Director',
          email: 'test@example.com', phone: '+36 30 123 4567', notes: '',
        },
      },
    },
  })
  expect(quote.status()).toBe(503)
})

test('contact and careers demo remain non-transmitting and staff inbox is protected', async ({ request }) => {
  const valid = { kind: 'contact', locale: 'en', acknowledged: true, payload: { company: 'Fictional Test', name: 'Test User', email: 'test@example.com', message: 'Synthetic message for automated tests.' } }
  expect((await request.post('/api/forge/submissions', { data: valid })).status()).toBe(503)
  expect((await request.get('/api/forge/admin/submissions?kind=contact')).status()).toBe(401)
})
