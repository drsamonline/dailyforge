// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['packages/*/tests/**/*.test.ts'],
    environment: 'node',
    // Argon2id is intentionally expensive (64 MiB, t=3, p=4).
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
