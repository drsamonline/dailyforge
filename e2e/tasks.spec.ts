// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('the task library shows every task and flags today’s', async ({ page }) => {
  await finishOnboarding(page)

  await page.getByRole('link', { name: 'Tasks' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()

  // Today's task is surfaced at the top, not buried in the list.
  const todayCard = page.getByRole('region', { name: "Today's task" })
  await expect(todayCard).toBeVisible()
  await expect(todayCard).toContainText(/Open today.s task/)

  // Every catalog task is listed, grouped under its pillar heading.
  const tasks = page.locator('.task')
  await expect(tasks.first()).toBeVisible()
  expect(await tasks.count()).toBeGreaterThanOrEqual(45)

  // Every task states its steps, and the pillar explainer answers "what is this?".
  await expect(page.locator('.task').first().locator('.steps li').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Speed/ })).toBeVisible()

  // Filtering by pillar and difficulty narrows the list down.
  await page.getByRole('button', { name: /^speed$/i }).click()
  await expect(page.locator('.task')).toHaveCount(9)
  await page.getByRole('button', { name: 'Hard', exact: true }).click()
  await expect(page.locator('.task')).toHaveCount(3)
})

test('a puzzle can be practised from the library without logging a day', async ({ page }) => {
  await finishOnboarding(page)

  await page.getByRole('link', { name: 'Tasks' }).click()
  await page.getByRole('button', { name: /^cognition$/i }).click()

  const card = page.locator('.task').filter({ hasText: '4×4 sudoku' })
  await card.getByRole('button', { name: 'Practise now' }).click()

  await expect(card.locator('.cell')).toHaveCount(16)
  await expect(card.getByText('Practice only')).toBeVisible()
})

test('completing today’s task moves the dashboard', async ({ page }) => {
  await finishOnboarding(page)

  await page.getByRole('button', { name: '3 — Just right' }).click()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
  await expect(page.getByText('1 day streak')).toBeVisible()
  await expect(page.getByText('days forged in total')).toBeVisible()
})
