// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { dailySeed, fromHex, readUint32LE, seedDigest, toHex } from '../src/seed'

const SALT = new Uint8Array([0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0, 0x01, 0x23, 0x45, 0x67])
const OTHER_SALT = new Uint8Array(12).fill(0xab)

/** Take n values from a generator. */
function take(rng: () => number, n: number): number[] {
  return Array.from({ length: n }, () => rng())
}

describe('dailySeed', () => {
  it('produces the same sequence for the same (salt, date, pillar)', async () => {
    const a = await dailySeed(SALT, '2026-12-04', 'speed')
    const b = await dailySeed(SALT, '2026-12-04', 'speed')
    expect(take(a, 10)).toEqual(take(b, 10))
  })

  it('changes the sequence when the date changes', async () => {
    const first = await dailySeed(SALT, '2026-12-04', 'speed')
    const second = await dailySeed(SALT, '2026-12-05', 'speed')
    expect(take(first, 10)).not.toEqual(take(second, 10))
  })

  it('changes the sequence when the pillar changes', async () => {
    const speed = await dailySeed(SALT, '2026-12-04', 'speed')
    const health = await dailySeed(SALT, '2026-12-04', 'health')
    expect(take(speed, 10)).not.toEqual(take(health, 10))
  })

  it('changes the sequence when the salt changes (F-10)', async () => {
    const withSalt = await dailySeed(SALT, '2026-12-04', 'speed')
    const withOtherSalt = await dailySeed(OTHER_SALT, '2026-12-04', 'speed')
    expect(take(withSalt, 10)).not.toEqual(take(withOtherSalt, 10))
  })

  it('generates values in [0, 1)', async () => {
    const rng = await dailySeed(SALT, '2026-12-04', 'activity')
    for (const value of take(rng, 50)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('derives the seed from a 32-byte SHA-256 digest', async () => {
    const digest = await seedDigest(SALT, '2026-12-04', 'speed')
    expect(digest).toHaveLength(32)
  })
})

describe('hex helpers', () => {
  it('round-trips bytes through hex', () => {
    expect(fromHex(toHex(SALT))).toEqual(SALT)
  })

  it('rejects malformed hex', () => {
    expect(() => fromHex('abc')).toThrow()
    expect(() => fromHex('zz')).toThrow()
  })
})

describe('readUint32LE', () => {
  it('reads little-endian 32-bit integers', () => {
    expect(readUint32LE(new Uint8Array([0x01, 0x02, 0x03, 0x04]), 0)).toBe(0x04030201)
  })

  it('reads a zero-filled value', () => {
    expect(readUint32LE(new Uint8Array(4), 0)).toBe(0)
  })

  it('reads the max uint32 bit pattern', () => {
    expect(readUint32LE(new Uint8Array([0xff, 0xff, 0xff, 0xff]), 0)).toBe(0xffffffff)
  })

  it('treats a too-short digest as zero padding instead of NaN', () => {
    expect(readUint32LE(new Uint8Array([0x01]), 0)).toBe(1)
  })
})
