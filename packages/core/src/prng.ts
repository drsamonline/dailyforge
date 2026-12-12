// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * mulberry32 — tiny, deterministic, well-known PRNG.
 * See ARCHITECTURE.md §5.
 *
 * The same 32-bit seed always yields the same sequence, on every platform:
 * only 32-bit integer arithmetic (`| 0`, `Math.imul`, `>>>`) is used, never
 * floating point rounding that could differ between engines.
 */
export type Rng = () => number

export function mulberry32(seed: number): Rng {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
