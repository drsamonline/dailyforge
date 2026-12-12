// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

/**
 * Cross-day test: three consecutive "far too easy" ratings should raise the
 * level from Steady (medium) to Hard. Time is mocked so each day is a real
 * date change rather than a same-day edge case.
 */
test('three easy days step the daily difficulty up on the fourth', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T09:00:00') })
  await finishOnboarding(page)

  async function completeDayWithEasyRating() {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: "Today's action" })).toBeVisible()
    await page.getByRole('button', { name: '5 — Far too easy' }).click()
    await page.getByRole('button', { name: 'Mark complete' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()
  }

  async function tomorrow() {
    await page.clock.fastForward('24:00:00')
  }

  await completeDayWithEasyRating() // 1 December
  await tomorrow()
  await completeDayWithEasyRating() // 2 December
  await tomorrow()

  // Two easy ratings are not enough to move the level.
  await page.goto('/tasks')
  await expect(page.locator('.today-line')).toContainText('Steady')

  await completeDayWithEasyRating() // 3 December
  await tomorrow()

  // The third easy rating raises medium -> hard for 4 December.
  await page.goto('/tasks')
  await expect(page.locator('.today-line')).toContainText('Hard')
})
