// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * SPDX header check (AGENTS.md §2.9).
 *
 * Every source file must carry:
 *   // SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
 * (or the /* ... *\/ comment form for CSS/config files).
 */
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'

const ROOT = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(
  /^\/(?=[A-Za-z]:)/,
  '',
)

const SOURCE_EXTENSIONS = new Set([
  '.ts',
  '.js',
  '.mjs',
  '.cjs',
  '.svelte',
  '.css',
  '.rs',
  '.html',
])

const SKIP_DIRECTORIES = new Set([
  'node_modules',
  'build',
  'dist',
  'docs',
  '.svelte-kit',
  'target',
  '.git',
  '.vite',
])

const ALLOWED = /SPDX-License-Identifier:\s*PolyForm-Noncommercial-1\.0\.0/

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (SKIP_DIRECTORIES.has(entry.name)) continue
      files.push(...(await walk(path)))
    } else if (entry.isFile()) {
      const dot = entry.name.lastIndexOf('.')
      const extension = dot === -1 ? '' : entry.name.slice(dot).toLowerCase()
      if (SOURCE_EXTENSIONS.has(extension)) files.push(path)
    }
  }
  return files
}

const files = await walk(ROOT)
const missing = []

for (const file of files) {
  const contents = await readFile(file, 'utf8')
  // The header must appear in the first ~400 characters (before the code).
  if (!ALLOWED.test(contents.slice(0, 400))) {
    missing.push(relative(ROOT, file).replaceAll('\\', '/'))
  }
}

if (missing.length > 0) {
  console.error(`FAIL: ${missing.length} source file(s) without an SPDX header:`)
  for (const file of missing) console.error(`  ${file}`)
  process.exit(1)
}

console.log(`SPDX headers present on all ${files.length} source files.`)
