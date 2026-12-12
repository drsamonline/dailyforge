// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

const PAGES = [
  { name: 'Onboarding', path: '/onboarding', onboard: false },
  { name: 'Today', path: '/', onboard: true },
  { name: 'Tasks', path: '/tasks', onboard: true },
  { name: 'Dashboard', path: '/dashboard', onboard: true },
  { name: 'Program', path: '/program', onboard: true },
  { name: 'Assessments', path: '/assessments', onboard: true },
  { name: 'Achievements', path: '/achievements', onboard: true },
  { name: 'Skill tree', path: '/skill-tree', onboard: true },
  { name: 'Settings', path: '/settings', onboard: true },
]

test('the skip link is first in the tab order and bypasses the nav', async ({ page }) => {
  await finishOnboarding(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

for (const target of PAGES) {
  test(`${target.name} has zero accessibility violations`, async ({ page }) => {
    if (target.onboard) await finishOnboarding(page)
    await page.goto(target.path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()

    const summary = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')),
    }))

    expect(summary).toEqual([])
  })
}
