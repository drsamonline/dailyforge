// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Serve `apps/web/build` as a static SPA for the Playwright suite.
 *
 *   node scripts/serve-build.mjs [port]
 *
 * Deliberately tiny and offline: no SPA fallback beyond index.html, no remote
 * assets, and a correct Content-Type for every file it can return.
 */
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'

const ROOT = decodeURIComponent(new URL('../apps/web/build/', import.meta.url).pathname).replace(
  /^\/(?=[A-Za-z]:)/,
  '',
)
const PORT = Number(process.argv[2] ?? 4174)
const HOST = '127.0.0.1'

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
}

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/')
  const safe = normalize(decoded).replace(/^([/\\])+/, '')
  if (safe.startsWith('..') || safe.includes(`..${sep}`)) return null

  const candidate = join(ROOT, safe)
  try {
    const info = await stat(candidate)
    if (info.isFile()) return candidate
    if (info.isDirectory()) {
      const index = join(candidate, 'index.html')
      const indexInfo = await stat(index)
      if (indexInfo.isFile()) return index
    }
  } catch {
    // fall through to the SPA shell
  }
  return join(ROOT, 'index.html')
}

const server = createServer(async (request, response) => {
  const file = await resolveFile(request.url ?? '/')
  if (!file) {
    response.writeHead(403).end('forbidden')
    return
  }
  try {
    await stat(file)
  } catch {
    response.writeHead(404).end('not found')
    return
  }
  response.writeHead(200, {
    'content-type': CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  })
  createReadStream(file).pipe(response)
})

server.listen(PORT, HOST, () => {
  console.log(`serving ${ROOT} at http://${HOST}:${PORT}`)
})
