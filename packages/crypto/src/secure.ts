// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Encrypted export/import — Argon2id (hash-wasm) + AES-256-GCM (WebCrypto).
 * Parameters are locked in envelope.ts; do not weaken them without an ADR.
 */
import { argon2id } from 'hash-wasm'
import type { ZodType } from 'zod'
import {
  EXPORT_VERSION,
  EnvelopeSchema,
  ExportError,
  KDF_PARAMS,
  MAX_IMPORT_BYTES,
  NONCE_BYTES,
  SALT_BYTES,
  TAG_BYTES,
  type Envelope,
} from './envelope'
import { base64ToBytes, bytesToBase64, concatBytes, randomBytes } from './bytes'

const encoder = new TextEncoder()
const decoder = new TextDecoder()

/** Derive the 32-byte AES key from the passphrase and a 16-byte salt. */
export async function deriveKey(
  passphrase: string,
  salt: Uint8Array,
): Promise<Uint8Array> {
  if (passphrase.length === 0) {
    throw new ExportError('empty_passphrase', 'a passphrase is required to protect the export')
  }
  const key = await argon2id({
    password: passphrase,
    salt,
    parallelism: KDF_PARAMS.parallelism,
    iterations: KDF_PARAMS.iterations,
    memorySize: KDF_PARAMS.memorySize,
    hashLength: KDF_PARAMS.hashLength,
    outputType: 'binary',
  })
  return key as Uint8Array
}

async function importAesKey(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', raw as BufferSource, 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ])
}

/**
 * Encrypt a JSON-serialisable payload into a single envelope string.
 * A fresh salt and nonce are generated for every export.
 */
export async function encryptJson(
  payload: unknown,
  passphrase: string,
): Promise<string> {
  const salt = randomBytes(SALT_BYTES)
  const nonce = randomBytes(NONCE_BYTES)
  const key = await importAesKey(await deriveKey(passphrase, salt))

  const plaintext = encoder.encode(JSON.stringify(payload))
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce as BufferSource, tagLength: TAG_BYTES * 8 },
      key,
      plaintext as BufferSource,
    ),
  )
  if (sealed.length <= TAG_BYTES) {
    throw new ExportError('decrypt_failed', 'encryption produced an empty ciphertext')
  }

  const envelope: Envelope = {
    v: EXPORT_VERSION,
    kdf: 'argon2id',
    salt: bytesToBase64(salt),
    nonce: bytesToBase64(nonce),
    ciphertext: bytesToBase64(sealed.slice(0, sealed.length - TAG_BYTES)),
    tag: bytesToBase64(sealed.slice(sealed.length - TAG_BYTES)),
  }
  return JSON.stringify(envelope)
}

/**
 * Decrypt and validate an export.
 *
 * Order of checks: size cap -> envelope shape -> key derivation -> GCM tag ->
 * payload schema. Any failure throws an ExportError and never returns data.
 */
export async function decryptJson<T>(
  envelopeText: string,
  passphrase: string,
  payloadSchema: ZodType<T>,
): Promise<T> {
  if (encoder.encode(envelopeText).length > MAX_IMPORT_BYTES) {
    throw new ExportError('too_large', 'export exceeds the 50 MB import cap')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(envelopeText)
  } catch (cause) {
    throw new ExportError('invalid_envelope', 'export is not valid JSON', { cause })
  }

  const envelope = EnvelopeSchema.safeParse(parsed)
  if (!envelope.success) {
    throw new ExportError('invalid_envelope', 'export envelope failed validation', {
      cause: envelope.error,
    })
  }

  const salt = base64ToBytes(envelope.data.salt)
  const nonce = base64ToBytes(envelope.data.nonce)
  const ciphertext = base64ToBytes(envelope.data.ciphertext)
  const tag = base64ToBytes(envelope.data.tag)

  if (salt.length !== SALT_BYTES || nonce.length !== NONCE_BYTES || tag.length !== TAG_BYTES) {
    throw new ExportError(
      'invalid_envelope',
      `salt must be ${SALT_BYTES} bytes, nonce ${NONCE_BYTES}, tag ${TAG_BYTES}`,
    )
  }

  const key = await importAesKey(await deriveKey(passphrase, salt))

  let plaintext: ArrayBuffer
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonce as BufferSource, tagLength: TAG_BYTES * 8 },
      key,
      concatBytes(ciphertext, tag) as BufferSource,
    )
  } catch (cause) {
    // Wrong passphrase, wrong salt, or tampered ciphertext/tag all land here.
    throw new ExportError('decrypt_failed', 'decryption failed: wrong passphrase or tampered file', {
      cause,
    })
  }

  let payload: unknown
  try {
    payload = JSON.parse(decoder.decode(plaintext))
  } catch (cause) {
    throw new ExportError('invalid_payload', 'decrypted payload is not valid JSON', { cause })
  }

  const result = payloadSchema.safeParse(payload)
  if (!result.success) {
    throw new ExportError('invalid_payload', 'decrypted payload failed validation', {
      cause: result.error,
    })
  }
  return result.data
}
