# DailyForge — Architecture Decision Records

**Owner:** DR SOHIL MOMIN
**Contact:** sohilmomin2000@gmail.com

These records cover decisions taken after the plan was locked. Anything here
that touches a **locked decision** in `PLAN.md` is called out explicitly and
needs the Project Owner's sign-off to change.

---

## ADR-001 — SvelteKit's version check, and what "no runtime network" means

**Status:** Accepted (2026-12-08)
**Touches:** locked decision "offline-first, server-zero" (`PLAN.md` §2.1)

**Context.** SvelteKit 3 calls `updated.check()` when the window regains focus
or becomes visible, and (unless disabled) on a poll interval. That check
fetches `/_app/version.json` to detect a new deployment. Our
`connect-src 'none'` CSP blocks the request, so no bytes leave the device, but
the browser still *attempts* a same-origin request.

**Decision.**

1. Set `version: { pollInterval: 0 }` in `vite.config.ts` so the periodic
   timer never runs.
2. Keep `connect-src 'none'` unchanged. The remaining focus/visibility check
   is blocked by the CSP and cannot succeed.
3. The offline Playwright test asserts **zero** runtime `fetch`/`xhr`/
   `websocket` requests apart from `/_app/version.json`, which is named in the
   assertion so its presence is explicit rather than hidden.

**Consequences.** The app cannot detect a new deployment by itself; updates
ship as new installs. If a future SvelteKit release removes the focus-triggered
check, delete the exception from `e2e/offline.spec.ts`.

---

## ADR-002 — The service worker never calls the network

**Status:** Accepted (2026-12-08)

**Context.** A cache-first service worker is the usual way to get offline
reloads, but it normally falls back to `fetch()` for cache misses — a runtime
network path, which `AGENTS.md` §2.1 forbids.

**Decision.** `apps/web/src/service-worker.ts` is **cache-only**:

- On install it precaches the whole build, the static files, `/` and
  `/index.html`.
- Every same-origin `GET` is answered from the cache. Navigations without a
  cache entry get the cached SPA shell. Anything else gets a synthetic
  `504 Offline` response.
- Cross-origin requests are left alone (they are blocked by the CSP anyway).

**Consequences.** No `fetch()` appears anywhere in `apps/web/src`, so the CI
grep stays clean and the worker cannot phone home. A cache miss can never
silently fetch from the network, which also means a partially installed cache
fails loudly (a 504) rather than quietly going online.

---

## ADR-003 — SvelteKit 3 configuration lives in `vite.config.ts`

**Status:** Accepted (2026-12-08)
**Supersedes:** the `svelte.config.ts` scaffold

**Context.** SvelteKit 3 removed `svelte.config.js`; framework options are
passed to the `sveltekit()` Vite plugin. The old `svelte.config.ts` (and the
`adapter`/`ssr` keys in the root `vite.config.ts`) were not just wrong — they
were the reason `pnpm build` could never succeed.

**Decision.** All SvelteKit configuration — adapter, CSP, version polling —
lives in `apps/web/vite.config.ts`. `$lib` is replaced by the subpath import
`#lib` (`imports` in `apps/web/package.json`), as SvelteKit 3 requires.
`ssr = false` and `prerender = false` stay in `src/routes/+layout.ts` as
`AGENTS.md` §5 requires.

---

## ADR-004 — Tauri shell is deny-by-default and packaging is off

**Status:** Accepted (2026-12-08), packaging deferred

**Context.** The scaffold's `tauri.conf.json` was Tauri 1 shaped, its
capability targeted a window label (`main`) that did not exist (`DailyForge`),
and it granted `shell.open` and an `fs.allowedPaths` list — both explicitly
forbidden by `AGENTS.md` §8.

**Decision.**

- Rewrite the config in the Tauri 2 shape (`build.frontendDist`, `app.windows`,
  `app.security.csp`), with the same CSP as the PWA.
- Window label is `main`; capabilities are `core:default` only. The
  `dialog`, `fs` (appdata) and `notification` permissions from
  `ARCHITECTURE.md` §4 come back **with their plugins** (`tauri-plugin-dialog`,
  `tauri-plugin-fs`, `tauri-plugin-notification`), which are not installed yet.
- `bundle.active` is `false`: packaging needs app icons (.ico/.icns/.png) and a
  Rust toolchain, neither of which is in the repo yet. `cargo check` in CI
  verifies the shell still compiles.

---

## ADR-005 — SPDX checking without the `reuse` tool

**Status:** Accepted (2026-12-08)
**Replaces:** the `reuse lint` step in `ARCHITECTURE.md` §13

**Context.** `reuse lint` was in the CI plan but `reuse` is a Python tool that
was never added, and `.reuse/dep5` did not exist — so the step could not run.

**Decision.** `scripts/check-spdx.mjs` walks the repository (skipping build
output and dependencies) and asserts that every source file carries
`SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0` in its first 400
characters. It runs locally as `pnpm check:spdx` and in CI.

---

## ADR-006 — Local database is not encrypted at rest

**Status:** Confirmed (2026-12-08)
**Mirrors:** `AUDIT.md` F-13, `PLAN.md` §6

**Decision.** IndexedDB is stored unencrypted; OS full-disk encryption is the
boundary. Exports are encrypted with Argon2id + AES-256-GCM and are the only
thing designed to leave the device. This is recorded here so a future reviewer
does not mistake it for an oversight.

---

## ADR-007 — `'wasm-unsafe-eval'` in `script-src`

**Status:** Accepted (2026-12-08)
**Touches:** the CSP string in `ARCHITECTURE.md` §3 (locked; owner approved the addition)

**Context.** Argon2id runs through `hash-wasm`, which instantiates a
WebAssembly module. Under `script-src 'self'` alone the browser refuses
(`CompileError: WebAssembly.instantiate(): Refused to compile...`), so every
encrypted export threw and the Settings screen showed its generic error.
This was invisible in unit tests because Node has no CSP.

**Decision.** Add `'wasm-unsafe-eval'` to `script-src` in both the PWA
(`vite.config.ts`) and Tauri (`tauri.conf.json`) CSPs.

**Why it is safe.** `'wasm-unsafe-eval'` allows WebAssembly *compilation*
only. It does not permit `eval()`, `new Function()`, or string-to-code
conversion in JavaScript. The CI grep still forbids `eval(` and
`new Function`, and `connect-src 'none'` is untouched.

---

## ADR-008 — A browsable task library, still one action a day

**Status:** Accepted (2026-12-08)
**Touches:** the locked decision "One action a day. 2–10 minutes. Never more."
(`PLAN.md`)

**Context.** Users reported that the app showed no tasks at all — only a single
hero card generated for the current day plus developer-facing text. They could
not see what the library contained, which read as an empty product.

**Decision.** Add `/tasks`, a read-only library listing all 25 catalog actions
grouped by pillar, each with instructions, duration, difficulty, rationale,
citation and seated variant. Today's action is flagged in the list.

The locked decision is unchanged: exactly one action per day is *completable*,
and `/today` remains the only place progress can be recorded. The library
browses and explains; it does not add work.

**Consequences.** Completing an arbitrary library task is impossible by
construction (the plan entry is written only from today's action id), so the
decision cannot be violated by the UI. Browsing also serves the spectated
"what's coming" need without a second daily commitment.

---

## ADR-009 — Task runners are optional, completion is never gated

**Status:** Accepted (2026-12-08)
**Touches:** the Today screen

**Context.** Each daily task now has a runner: a countdown (a walk, a
meditation), a step checklist (reps and rounds), or a playable puzzle (sudoku,
mental arithmetic, reaction, digit span). Gating "Mark complete" on the runner
would be tempting, but it punishes the honest case — you did the walk without
starting the timer, or the phone was in your pocket.

**Decision.** The runner is practice and record, not a gate. "Mark complete"
requires a self-rating (as before) and nothing else. When a runner *is*
finished the screen says so and encourages completing the day.

**Consequences.** No user can be locked out of recording a day they actually
did. The trade-off is that the app cannot prove the work happened; it never
could, and it does not collect the data to try.

---

## Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`, `[BUG]`, `[CLA]`.
