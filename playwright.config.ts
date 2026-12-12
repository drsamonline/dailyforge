// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { defineConfig, devices } from '@playwright/test'

/**
 * The suite runs against the *production* build, because that is where the
 * Content-Security-Policy and the service worker are real.
 */
export default defineConfig({
  testDir: 'e2e',
  // Argon2id (64 MiB, t=3) is deliberately slow; give each test room.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node scripts/serve-build.mjs 4174',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
