// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'
import { finishOnboarding } from './helpers'

test('a daily reminder can be enabled, fires once and persists its time', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-02T09:00:00') })

  // Headless Chromium reports notifications as denied, so stand in a granted
  // implementation and record what the app would have shown.
  await page.addInitScript(() => {
    const shown: Array<{ title: string; body?: string }> = []
    ;(window as unknown as { __dailyforgeNotifications: typeof shown }).__dailyforgeNotifications =
      shown

    class MockNotification {
      static permission = 'granted'
      static requestPermission = async () => 'granted'
      constructor(title: string, options?: { body?: string }) {
        shown.push({ title, body: options?.body })
      }
    }

    Object.defineProperty(window, 'Notification', {
      value: MockNotification,
      configurable: true,
    })
  })

  await finishOnboarding(page)
  await page.getByRole('link', { name: 'Settings', exact: true }).click()

  const toggle = page.getByLabel('Remind me once a day')
  await toggle.check()
  await expect(page.getByRole('status').filter({ hasText: 'Reminders on for' })).toBeVisible()

  // The scheduler checks once a minute; from 09:00 the default reminder is due.
  await page.clock.fastForward('01:00')
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __dailyforgeNotifications: unknown[] }).__dailyforgeNotifications
            .length,
      ),
    )
    .toBe(1)

  await page.getByLabel('Reminder time').fill('07:30')
  await page.reload()

  await expect(page.getByLabel('Remind me once a day')).toBeChecked()
  await expect(page.getByLabel('Reminder time')).toHaveValue('07:30')

  // Already shown today: a reload must not notify twice.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __dailyforgeNotifications: unknown[] }).__dailyforgeNotifications
            .length,
      ),
    )
    .toBe(0)
})
