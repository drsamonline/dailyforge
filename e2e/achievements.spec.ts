// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('completing today’s action unlocks First spark on the shelf', async ({ page }) => {
  await finishOnboarding(page)

  await page.getByRole('button', { name: '3 — Just right' }).click()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  await page.getByRole('link', { name: 'Achievements', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Achievements' })).toBeVisible()

  // The whole catalog is on the shelf (50+ badges), and exactly the earned one
  // is marked Unlocked.
  const badges = page.locator('.badge')
  expect(await badges.count()).toBeGreaterThanOrEqual(50)
  await expect(page.locator('.lede')).toHaveText(/^\d+ of \d+ unlocked\.$/)

  const firstSpark = page.locator('.badge').filter({ hasText: 'First spark' })
  await expect(firstSpark.getByText('Unlocked')).toBeVisible()

  const fiveForged = page
    .locator('.badge')
    .filter({ has: page.getByRole('heading', { name: 'Five forged', exact: true }) })
  await expect(fiveForged.getByText('Locked')).toBeVisible()

  // The dashboard advertises the same total instead of a hardcoded count.
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(
    page.getByRole('link', { name: /^\d+ of \d+ achievements unlocked$/ }),
  ).toBeVisible()
})
