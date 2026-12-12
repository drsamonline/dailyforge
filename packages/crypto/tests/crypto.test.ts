// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  base64ToBytes,
  bytesToBase64,
  decryptJson,
  encryptJson,
  ExportError,
  MAX_IMPORT_BYTES,
} from '../src/index'

const PayloadSchema = z.strictObject({
  hello: z.string(),
  count: z.number().int(),
})
const PAYLOAD = { hello: 'forge', count: 42 }
const PASSPHRASE = 'correct horse battery staple'

function readEnvelope(text: string) {
  return JSON.parse(text) as Record<string, string | number>
}

describe('encrypted export/import', () => {
  it('round-trips a payload', async () => {
    const envelope = await encryptJson(PAYLOAD, PASSPHRASE)
    await expect(decryptJson(envelope, PASSPHRASE, PayloadSchema)).resolves.toEqual(PAYLOAD)
  })

  it('rejects a tampered ciphertext', async () => {
    const envelope = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    const ciphertext = base64ToBytes(String(envelope.ciphertext))
    ciphertext[0] = (ciphertext[0] ?? 0) ^ 0xff
    envelope.ciphertext = bytesToBase64(ciphertext)

    await expect(
      decryptJson(JSON.stringify(envelope), PASSPHRASE, PayloadSchema),
    ).rejects.toMatchObject({ code: 'decrypt_failed' })
  })

  it('rejects a tampered authentication tag', async () => {
    const envelope = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    const tag = base64ToBytes(String(envelope.tag))
    tag[tag.length - 1] = (tag[tag.length - 1] ?? 0) ^ 0x01
    envelope.tag = bytesToBase64(tag)

    await expect(
      decryptJson(JSON.stringify(envelope), PASSPHRASE, PayloadSchema),
    ).rejects.toMatchObject({ code: 'decrypt_failed' })
  })

  it('rejects a wrong passphrase', async () => {
    const envelope = await encryptJson(PAYLOAD, PASSPHRASE)
    await expect(
      decryptJson(envelope, 'not the passphrase', PayloadSchema),
    ).rejects.toMatchObject({ code: 'decrypt_failed' })
  })

  it('rejects a wrong salt', async () => {
    const envelope = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    const salt = base64ToBytes(String(envelope.salt))
    salt[0] = (salt[0] ?? 0) ^ 0xff
    envelope.salt = bytesToBase64(salt)

    await expect(
      decryptJson(JSON.stringify(envelope), PASSPHRASE, PayloadSchema),
    ).rejects.toMatchObject({ code: 'decrypt_failed' })
  })

  it('rejects an oversized file before doing any work', async () => {
    const oversized = 'x'.repeat(MAX_IMPORT_BYTES + 1)
    await expect(decryptJson(oversized, PASSPHRASE, PayloadSchema)).rejects.toMatchObject({
      code: 'too_large',
    })
  })

  it('rejects an invalid envelope schema', async () => {
    const envelope = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    envelope.v = 99

    await expect(
      decryptJson(JSON.stringify(envelope), PASSPHRASE, PayloadSchema),
    ).rejects.toBeInstanceOf(ExportError)
    await expect(
      decryptJson(JSON.stringify(envelope), PASSPHRASE, PayloadSchema),
    ).rejects.toMatchObject({ code: 'invalid_envelope' })
  })

  it('rejects a payload that fails its schema', async () => {
    const envelope = await encryptJson({ hello: 'forge', count: 'not a number' }, PASSPHRASE)
    await expect(
      decryptJson(envelope, PASSPHRASE, PayloadSchema),
    ).rejects.toMatchObject({ code: 'invalid_payload' })
  })

  it('uses a fresh salt and nonce for every export', async () => {
    const first = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    const second = readEnvelope(await encryptJson(PAYLOAD, PASSPHRASE))
    expect(first.salt).not.toBe(second.salt)
    expect(first.nonce).not.toBe(second.nonce)
    expect(first.ciphertext).not.toBe(second.ciphertext)
  })
})
