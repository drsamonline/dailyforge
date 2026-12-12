// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Offline-first service worker (ARCHITECTURE.md §2).
 *
 * Every asset is precached on install and every request is answered from the
 * cache — this worker never calls the network (AGENTS.md §2.1). That is why
 * an offline reload works and why the app cannot phone home even if some
 * dependency tried: there is no fetch path at all.
 *
 * Updates ship as new installs: a new build has new hashed asset names and a
 * new `version`, so the new cache is populated on install and the old one is
 * dropped on activate.
 *
 * SvelteKit 3 replaced `$service-worker`; the manifest lives in `$app/manifest`
 * and the version in `$app/env`. The file is excluded from `tsconfig.json`
 * (as SvelteKit recommends) because those modules only exist after a build,
 * so the handler shapes are typed locally below.
 */
import { version } from '$app/env'
import { assets, immutable } from '$app/manifest'
import { resolve } from '$app/paths'

interface ExtendableEventLike extends Event {
  waitUntil(promise: Promise<unknown>): void
}

interface FetchEventLike extends ExtendableEventLike {
  request: Request
  respondWith(response: Promise<Response>): void
}

interface ServiceWorkerScope {
  location: Location
  clients: { claim(): Promise<void> }
  skipWaiting(): Promise<void>
  addEventListener(type: 'install' | 'activate', listener: (event: ExtendableEventLike) => void): void
  addEventListener(type: 'fetch', listener: (event: FetchEventLike) => void): void
}

const worker = globalThis as unknown as ServiceWorkerScope
const CACHE = `dailyforge-${version}`
const SHELL = resolve('/')

const toPath = (path: string): string => (path.startsWith('/') ? path : `/${path}`)

// The build's immutable assets, the static files, and the SPA shell. A reload
// and a deep link both need the shell, which is not part of either manifest.
const PRECACHE = [
  ...new Set([
    ...immutable.map((file) => toPath(file.path)),
    ...assets.map((file) => toPath(file.path)),
    SHELL,
  ]),
]

worker.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(PRECACHE)
      await worker.skipWaiting()
    })(),
  )
})

worker.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await worker.clients.claim()
    })(),
  )
})

worker.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== worker.location.origin) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const cached = await cache.match(request, { ignoreSearch: true })
      if (cached) return cached

      // Deep links and reloads resolve to the precached SPA shell.
      if (request.mode === 'navigate') {
        const shell = await cache.match(SHELL)
        if (shell) return shell
      }

      return new Response('', {
        status: 504,
        statusText: 'Offline: not in the DailyForge cache',
      })
    })(),
  )
})
