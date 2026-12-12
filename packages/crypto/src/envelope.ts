// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Export envelope — ARCHITECTURE.md §7.
 *
 *   { v, kdf: 'argon2id', salt, nonce, ciphertext, tag }
 *
 * Every value is base64. The envelope is strict: unknown keys are rejected so
 * a tampered or hand-edited file cannot smuggle extra fields into the importer.
 */
import { z } from 'zod'

export const EXPORT_VERSION = 1

/** Argon2id parameters (ARCHITECTURE.md §7). memorySize is in KiB. */
export const KDF_PARAMS = {
  memorySize: 64 * 1024, // 64 MiB
  iterations: 3,
  parallelism: 4,
  hashLength: 32, // AES-256 key
} as const

export const SALT_BYTES = 16
export const NONCE_BYTES = 12
export const TAG_BYTES = 16

/** Import size cap (ARCHITECTURE.md §7): 50 MB. */
export const MAX_IMPORT_BYTES = 50 * 1024 * 1024

const base64 = z
  .string()
  .min(1)
  .regex(/^[A-Za-z0-9+/]+={0,2}$/, 'must be base64')

export const EnvelopeSchema = z.strictObject({
  v: z.literal(EXPORT_VERSION),
  kdf: z.literal('argon2id'),
  salt: base64,
  nonce: base64,
  ciphertext: base64,
  tag: base64,
})

export type Envelope = z.infer<typeof EnvelopeSchema>

export type ExportErrorCode =
  | 'empty_passphrase'
  | 'too_large'
  | 'invalid_envelope'
  | 'decrypt_failed'
  | 'invalid_payload'

export class ExportError extends Error {
  readonly code: ExportErrorCode

  constructor(code: ExportErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'ExportError'
    this.code = code
  }
}
