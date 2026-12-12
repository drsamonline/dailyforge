// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
import { expect, test } from '@playwright/test'

const BUILD = join(process.cwd(), 'apps', 'web', 'build')
const MB = 1024 * 1024
const KB = 1024

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(path)))
    else files.push(path)
  }
  return files
}

test('PWA build stays under 30 MB gzipped', async () => {
  const files = await walk(BUILD)
  let total = 0
  for (const file of files) total += gzipSync(await readFile(file), { level: 9 }).length

  console.log(`build: ${(total / MB).toFixed(2)} MB gzipped in ${files.length} files`)
  expect(total).toBeLessThan(30 * MB)
})

test('JS first load stays under 350 KB gzipped', async () => {
  const html = await readFile(join(BUILD, 'index.html'), 'utf8')
  const referenced = [
    ...new Set(
      [...html.matchAll(/(?:src|href)="(\/?_app\/[^"]+\.js)"/g)].map((match) =>
        (match[1] ?? '').replace(/^\//, ''),
      ),
    ),
  ]

  let total = 0
  for (const path of referenced) {
    total += gzipSync(await readFile(join(BUILD, relative('.', path).replaceAll('\\', '/'))), {
      level: 9,
    }).length
  }

  console.log(`first load: ${(total / KB).toFixed(1)} KB gzipped in ${referenced.length} files`)
  expect(total).toBeLessThan(350 * KB)
})
