// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

const THEMES = [
  { label: 'Light', attr: 'light' },
  { label: 'High contrast', attr: 'high-contrast' },
] as const

const PAGES = ['/', '/dashboard', '/program', '/assessments', '/settings']

for (const theme of THEMES) {
  test(`the ${theme.attr} theme is accessible and persists`, async ({ page }) => {
    await finishOnboarding(page)
    await page.goto('/settings')
    await page.getByRole('button', { name: theme.label, exact: true }).click()
    await expect(page.locator('.app')).toHaveAttribute('data-theme', theme.attr)

    for (const path of PAGES) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()

      const summary = results.violations.map((violation) => ({
        id: violation.id,
        help: violation.help,
        nodes: violation.nodes.map((node) => node.target.join(' ')),
      }))
      expect(summary).toEqual([])
    }

    // The choice survives a reload instead of snapping back to dark.
    await page.reload()
    await expect(page.locator('.app')).toHaveAttribute('data-theme', theme.attr)
  })
}
