// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('the 30-day program tracks today and a completed day', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-02T10:00:00') })
  await finishOnboarding(page)

  await page.getByRole('link', { name: 'Program', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: '30-day forge' })).toBeVisible()

  const days = page.locator('.day')
  await expect(days).toHaveCount(30)
  await expect(days.first()).toHaveClass(/today/)
  await expect(page.locator('.program-summary')).toContainText('Day 1 of 30')
  await expect(page.locator('.milestone')).toHaveCount(3)

  await page.getByRole('link', { name: 'Today', exact: true }).click()
  await page.getByRole('button', { name: '3 — Just right' }).click()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  await page.getByRole('link', { name: 'Program', exact: true }).click()
  await expect(days.first()).toHaveClass(/completed/)
  await expect(days.first()).toContainText('Done')
  await expect(page.locator('.program-summary')).toContainText('1 completed')
})
