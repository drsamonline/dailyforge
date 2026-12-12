// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('a manual check saves, shows in history and builds a trend', async ({ page }) => {
  await finishOnboarding(page)
  await page.goto('/assessments')
  await expect(page.getByRole('heading', { level: 1, name: 'Assessments' })).toBeVisible()

  const card = page.getByRole('region', { name: 'Resting heart rate' })
  await card.getByLabel('Beats per minute').fill('62')
  await card.getByRole('button', { name: 'Save result' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Resting heart rate result saved' }),
  ).toBeVisible()

  const historyRow = page.locator('tbody tr').filter({ hasText: 'Resting heart rate' })
  await expect(historyRow).toContainText('62 bpm')

  const trend = page.locator('.trend').filter({ hasText: 'Resting heart rate' })
  await expect(trend).toContainText('62 bpm')
  await expect(trend).toContainText('1 result')

  // A second entry turns the card into a real trend with a delta and sparkline.
  await card.getByLabel('Beats per minute').fill('58')
  await card.getByRole('button', { name: 'Save result' }).click()
  await expect(trend).toContainText('58 bpm')
  await expect(trend).toContainText('2 results')
  await expect(trend).toContainText('-4 bpm since first')
  await expect(trend.locator('svg.spark')).toBeVisible()
})
