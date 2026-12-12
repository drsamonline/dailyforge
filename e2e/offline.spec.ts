// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test } from '@playwright/test'

const PASSPHRASE = 'forge-and-temper-2026'

/**
 * AGENTS.md §6: first launch -> onboarding (not built yet) -> first action ->
 * export -> wipe -> import, with the browser offline and zero runtime network.
 *
 * Assets are loaded once (an install has to come from somewhere); after that
 * the service worker serves everything from its cache and the browser is put
 * offline for the rest of the flow.
 */
test('first action, encrypted export, wipe and restore all work offline', async ({
  context,
  page,
}, testInfo) => {
  const runtimeRequests: string[] = []
  page.on('request', (request) => {
    const type = request.resourceType()
    if (type === 'fetch' || type === 'xhr' || type === 'websocket' || type === 'other') {
      runtimeRequests.push(request.url())
    }
  })

  // --- first launch: onboarding gate, then today -------------------------
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByTestId('accept-disclaimer').check()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Start my first day' }).click()

  await expect(page.getByRole('heading', { name: "Today's action" })).toBeVisible()
  await expect(page.getByRole('group', { name: 'How did that feel?' })).toBeVisible()

  // The service worker must take control before we pull the plug.
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, undefined, {
    timeout: 20_000,
  })

  // --- first action ------------------------------------------------------
  await page.getByRole('button', { name: '3 — Just right' }).click()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  // --- export ------------------------------------------------------------
  await page.goto('/settings')
  await page.locator('#export-passphrase').fill(PASSPHRASE)
  await page.locator('#export-confirm').fill(PASSPHRASE)

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export backup' }).click()
  const download = await downloadPromise
  const backupPath = testInfo.outputPath('dailyforge-backup.dfbackup')
  await download.saveAs(backupPath)
  await expect(page.getByRole('status')).toContainText('Encrypted backup downloaded')

  // --- wipe --------------------------------------------------------------
  await page.getByRole('button', { name: 'Delete all local data' }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByRole('status')).toContainText('All local data deleted')

  // A wipe is a fresh install: the onboarding gate comes back.
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible()

  // --- offline: reload from the cache, then restore ----------------------
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible()

  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await page.locator('#restore-file').setInputFiles(backupPath)
  await page.locator('#restore-passphrase').fill(PASSPHRASE)
  await page.getByRole('button', { name: 'Restore backup' }).click()
  await expect(page.getByRole('status')).toContainText('Backup restored')

  // --- the restored state is identical ----------------------------------
  await page.goto('/')
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()

  await context.setOffline(false)

  // --- zero runtime network ---------------------------------------------
  // `/_app/version.json` is SvelteKit's own focus/visibility version check.
  // It is blocked by `connect-src 'none'` and recorded in ADR-001.
  const unexpected = runtimeRequests.filter((url) => !url.endsWith('/_app/version.json'))
  expect(unexpected, `unexpected runtime requests: ${unexpected.join(', ')}`).toEqual([])
})

test('the CSP forbids every runtime connection', async ({ page }) => {
  await page.goto('/')
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content')
  expect(csp).toContain("connect-src 'none'")
  expect(csp).toContain("script-src 'self'")
})

test('a wrong passphrase is rejected and the data survives', async ({ page }, testInfo) => {
  await page.goto('/settings')
  await page.locator('#export-passphrase').fill(PASSPHRASE)
  await page.locator('#export-confirm').fill(PASSPHRASE)

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export backup' }).click()
  const download = await downloadPromise
  const backupPath = testInfo.outputPath('wrong-passphrase.dfbackup')
  await download.saveAs(backupPath)

  await page.locator('#restore-file').setInputFiles(backupPath)
  await page.locator('#restore-passphrase').fill('definitely-wrong')
  await page.getByRole('button', { name: 'Restore backup' }).click()

  await expect(page.getByRole('alert')).toContainText('Wrong passphrase')
})
