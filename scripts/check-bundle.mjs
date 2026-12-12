// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Bundle budget check — ARCHITECTURE.md §9.
 *
 *   - PWA build total (gzipped): < 30 MB
 *   - JS first load (gzipped):   < 350 KB
 *
 * "First load" is the entry plus every modulepreload/script in index.html —
 * exactly what the browser downloads before the app is interactive.
 */
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const MB = 1024 * 1024
const KB = 1024
const BUILD = decodeURIComponent(new URL('../apps/web/build/', import.meta.url).pathname).replace(
  /^\/(?=[A-Za-z]:)/,
  '',
)

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(path)))
    else if (entry.isFile()) files.push(path)
  }
  return files
}

function gzipSize(buffer) {
  return gzipSync(buffer, { level: 9 }).length
}

const files = await walk(BUILD)
let total = 0
const sizes = new Map()
for (const file of files) {
  const size = gzipSize(await readFile(file))
  sizes.set(relative(BUILD, file).replaceAll('\\', '/'), size)
  total += size
}

const html = await readFile(join(BUILD, 'index.html'), 'utf8')
const firstLoad = [...html.matchAll(/(?:src|href)="(\/?_app\/[^"]+\.js)"/g)]
  .map((match) => match[1].replace(/^\//, ''))
  .filter((path, index, all) => all.indexOf(path) === index)

let firstLoadTotal = 0
for (const path of firstLoad) {
  const size = sizes.get(path)
  if (size === undefined) {
    console.error(`index.html references a missing file: ${path}`)
    process.exit(1)
  }
  firstLoadTotal += size
}

const totalMb = total / MB
const firstLoadKb = firstLoadTotal / KB

console.log(`PWA build (gzipped):      ${totalMb.toFixed(2)} MB across ${files.length} files`)
console.log(`JS first load (gzipped):  ${firstLoadKb.toFixed(1)} KB across ${firstLoad.length} files`)

const failures = []
if (totalMb >= 30) failures.push(`PWA build ${totalMb.toFixed(2)} MB exceeds the 30 MB budget`)
if (firstLoadKb >= 350) failures.push(`JS first load ${firstLoadKb.toFixed(1)} KB exceeds the 350 KB budget`)

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL: ${failure}`)
  process.exit(1)
}

// Keep the file list quiet but available on demand.
if (process.argv.includes('--verbose')) {
  for (const [file, size] of [...sizes].sort((a, b) => b[1] - a[1]).slice(0, 15)) {
    console.log(`  ${(size / KB).toFixed(1).padStart(8)} KB  ${file}`)
  }
}

const buildStat = await stat(join(BUILD, 'index.html'))
if (!buildStat.isFile()) {
  console.error('missing build/index.html')
  process.exit(1)
}

console.log('Bundle budgets pass.')
