// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../src/prng'

describe('mulberry32 PRNG', () => {
  it('produces different sequences for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)())
  })

  it('produces values in [0, 1)', () => {
    for (let seed = 0; seed < 100; seed++) {
      const value = mulberry32(seed)()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('is deterministic for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 20; i++) expect(a()).toBe(b())
  })

  it('advances its state on every call', () => {
    const rng = mulberry32(7)
    expect(rng()).not.toBe(rng())
  })
})
