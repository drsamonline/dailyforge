// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, type Page } from '@playwright/test'

/**
 * First launch goes through onboarding (AGENTS.md §6). Every Playwright test
 * gets a fresh browser context, so each one has to do this once.
 */
export async function finishOnboarding(page: Page): Promise<void> {
  await page.goto('/onboarding')
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible()

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Not medical advice' })).toBeVisible()
  await page.getByTestId('accept-disclaimer').check()
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page.getByRole('heading', { name: 'Pick your focus' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page.getByRole('heading', { name: 'Starting point' })).toBeVisible()
  await page.getByRole('button', { name: 'Start my first day' }).click()

  await expect(page.getByRole('heading', { name: "Today's action" })).toBeVisible()
}
