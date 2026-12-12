// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// SvelteKit 3 reads its configuration from this plugin — svelte.config.js is
// no longer supported (it is what broke `pnpm build` before).
import adapter from '@sveltejs/adapter-static'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    sveltekit({
      // No runtime network (AGENTS.md §2.1): stop SvelteKit polling
      // `_app/version.json` for updates. Updates ship as new installs.
      version: { pollInterval: 0 },
      adapter: adapter({
        pages: 'build',
        assets: 'build',
        fallback: 'index.html',
        precompress: false,
        strict: true,
      }),
      // CSP from ARCHITECTURE.md §3. `connect-src 'none'` is the load-bearing
      // control: without an ADR it must never gain a value.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          // 'wasm-unsafe-eval' is required to instantiate hash-wasm's Argon2id
          // module; it permits WebAssembly compilation only, never eval().
          // See ADR.MD ADR-007.
          'script-src': ['self', 'wasm-unsafe-eval'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:', 'blob:'],
          'media-src': ['self', 'blob:'],
          'font-src': ['self'],
          'connect-src': ['none'],
          'worker-src': ['self', 'blob:'],
          'base-uri': ['none'],
          'form-action': ['none'],
          'object-src': ['none'],
        },
      },
    }),
  ],
})
