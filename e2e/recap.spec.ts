// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { stat } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('the weekly recap downloads a generated PNG', async ({ page }) => {
  await finishOnboarding(page)
  await page.getByRole('button', { name: '3 — Just right' }).click()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save recap image' }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toMatch(/^dailyforge-week-\d{4}-\d{2}-\d{2}\.png$/)
  const path = await download.path()
  expect(path).toBeTruthy()
  const info = await stat(path ?? '')
  expect(info.size).toBeGreaterThan(1000)

  await expect(
    page.getByRole('status').filter({ hasText: 'Saved dailyforge-week-' }),
  ).toBeVisible()
})
