// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Daily seed generation — ARCHITECTURE.md §5.
 *
 *   SHA-256(hex(salt) | YYYY-MM-DD | pillar) -> mulberry32
 *
 * The digest is awaited: without that `await` the digest is never available
 * and every day/pillar collapses onto the same seed (fixed in AUDIT F-21).
 */
import { mulberry32, type Rng } from './prng'

export type Pillar = 'speed' | 'strength' | 'activity' | 'health' | 'cognition'

export const PILLARS: readonly Pillar[] = [
  'speed',
  'strength',
  'activity',
  'health',
  'cognition',
]

const encoder = new TextEncoder()

/** Lowercase hex for any byte array. */
export function toHex(bytes: Uint8Array): string {
  let out = ''
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0')
  return out
}

/** Parse a lowercase/uppercase hex string into bytes. Throws on malformed input. */
export function fromHex(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new Error('hex string must have an even length')
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    const byte = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
    if (Number.isNaN(byte)) throw new Error('hex string contains non-hex characters')
    bytes[i] = byte
  }
  return bytes
}

/** Read a 32-bit little-endian unsigned integer. */
export function readUint32LE(digest: Uint8Array, offset = 0): number {
  const b0 = digest[offset] ?? 0
  const b1 = digest[offset + 1] ?? 0
  const b2 = digest[offset + 2] ?? 0
  const b3 = digest[offset + 3] ?? 0
  return ((b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) >>> 0) >>> 0
}

/** SHA-256 over `hex(salt)|dateISO|pillar`. */
export async function seedDigest(
  salt: Uint8Array,
  dateISO: string,
  pillar: Pillar,
): Promise<Uint8Array> {
  const data = encoder.encode(`${toHex(salt)}|${dateISO}|${pillar}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return new Uint8Array(digest)
}

/** Deterministic PRNG for one (salt, date, pillar) triple. */
export async function dailySeed(
  salt: Uint8Array,
  dateISO: string,
  pillar: Pillar,
): Promise<Rng> {
  const digest = await seedDigest(salt, dateISO, pillar)
  return mulberry32(readUint32LE(digest, 0))
}
