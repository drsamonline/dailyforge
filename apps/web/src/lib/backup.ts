// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { ExportError, MAX_IMPORT_BYTES } from '@dailyforge/crypto'

export const TOO_LARGE_MESSAGE = 'That file is bigger than the 50 MB import limit.'

/**
 * The 50 MB cap must be applied to the file on disk, before it is read into
 * memory — otherwise an oversized file is loaded in full just to be rejected.
 */
export function isBackupTooLarge(file: File): boolean {
  return file.size > MAX_IMPORT_BYTES
}

/**
 * Save an encrypted envelope as a file. This is a local Blob download — the
 * data never leaves the device and no network request is made.
 */
export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  // Give the browser a moment to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 5_000)
}

/** Map a crypto/import failure onto copy a non-technical user understands. */
export function describeBackupError(error: unknown): string {
  if (error instanceof ExportError) {
    switch (error.code) {
      case 'empty_passphrase':
        return 'Enter a passphrase first.'
      case 'too_large':
        return TOO_LARGE_MESSAGE
      case 'invalid_envelope':
        return 'That file is not a DailyForge backup.'
      case 'decrypt_failed':
        return 'Wrong passphrase, or the file has been altered.'
      case 'invalid_payload':
        return 'The backup opened but its contents are not valid.'
    }
  }
  console.error('backup failed:', error)
  return 'Something went wrong. Your existing data is unchanged.'
}

export function backupFilename(dateISO: string): string {
  return `dailyforge-${dateISO}.dfbackup`
}
