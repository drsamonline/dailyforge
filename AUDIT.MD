# DailyForge — Audit & Fix Log

**Date:** 2026-12-04
**Owner:** DR SOHIL MOMIN
**Website:** https://drsamonline.github.io
**Contact:** sohilmomin2000@gmail.com
**Scope:** Plan v1 (Tauri 2 + SvelteKit + SQLite-WASM + PolyForm Noncommercial)

This file records every issue found during review of the original plan and the
fix that was applied. It is the source of truth for **why** the current plan
looks the way it does.

---

## F-01 — SQLite-WASM in PWA requires COOP/COEP headers

**Issue:** `SharedArrayBuffer` (needed by `sqlite3-wasm` with some VFSes)
requires `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp`. Pure static hosting (GitHub
Pages, IPFS, `file://`) cannot set these headers.

**Fix:** Use **Dexie (IndexedDB)** as the single storage layer across PWA and
Tauri webview. No WASM, no special headers, works offline from first load.
Tauri may add native SQLite later behind a feature flag; **not in v1.**

**Consequence:** No raw SQL. All queries via Dexie's table/index API. Schema
versioning via Dexie's built-in versioned schema.

---

## F-02 — "No network calls" cannot be guaranteed by grep alone

**Issue:** Code review and grep miss obfuscated, dynamic, or
dependency-level calls.

**Fix (defense in depth):**

1. **CSP** in `index.html` (PWA) and `tauri.conf.json` (Tauri):
   `connect-src 'none'` (full string in `ARCHITECTURE.md`).
2. **Tauri 2 capabilities**: no `http:*`, `shell:*`, `process:*`, `updater:*`,
   `opener:*`.
3. **CI grep** of `src/` as a *backup* assertion, not the primary control.
4. **Playwright test** with `context.setOffline(true)` covering first
   launch → action completion, failing on any network request.

---

## F-03 — PWA notifications are not reliable when the app is closed

**Issue:** Without a push server, the Web Notifications API only fires while
the app is open. Periodic Background Sync is Chromium-only and unreliable.

**Fix:** Document the honest matrix. Set expectations in-app.

| Platform            | App open | App closed |
|---------------------|----------|------------|
| PWA (browser)       | ✅       | ❌         |
| Tauri (desktop)     | ✅       | ✅ (OS)    |
| Capacitor (Android) | ✅       | ✅ (local) |
| Capacitor (iOS)     | ✅       | ✅ (local) |

---

## F-04 — DCO does not permit commercial relicensing

**Issue:** Dual-licensing (PolyForm NC + paid commercial) requires the
Project Owner to relicense contributions. A DCO does not grant that right.

**Fix:** Require a **CLA** (Harmony-style, adapted) from every contributor.
See `CLA.md`.

---

## F-05 — Encrypted export without a strong KDF is insecure

**Fix:**

- KDF: **Argon2id** via `hash-wasm` — `m = 64 MiB`, `t = 3`, `p = 4`.
- Cipher: **AES-256-GCM** via WebCrypto.
- Salt: 16 random bytes (`crypto.getRandomValues`).
- Nonce: 12 random bytes per export.
- Verify GCM auth tag on import; reject on failure.
- Import size cap: **50 MB**.
- Schema validation: **Zod**.

---

## F-06 — Framework undecided

**Fix:** Lock **Svelte 5 (runes) + SvelteKit 2** with `adapter-static`,
`ssr = false`, `prerender = false`, `fallback: 'index.html'`.
TypeScript **strict**.

---

## F-07 — Reaction-time precision overstated

**Fix:** Median of **5 trials**, discard first, `performance.now()`, document
~16 ms browser granularity. Display in ms rounded to nearest ms, note
limitation in-app.

---

## F-08 — Bundle budget unrealistically low

**Fix:** Budgets:

- PWA: **< 30 MB gzipped**
- Tauri desktop: **< 60 MB** installer
- First-paint budget: **< 2 s** on a 4-year-old mid-range laptop.

Lottie is **not** shipped by default (use CSS/SVG/GSAP). Optional mascot pack
behind a feature flag.

---

## F-09 — No threat model / input rules

**Fix:** See `SECURITY.md`. Invariants:

- No `innerHTML`, no `{@html}`, no `eval`, no `new Function`,
  no `setTimeout(string)`.
- Zod validation at every boundary (import, custom action, notes, settings).
- Replace-all import (no merge) to avoid cross-record injection.
- No crash reporting, no analytics, no telemetry.

---

## F-10 — Determinism and salt handling

**Fix:**

- Seed: `SHA-256(salt ‖ YYYY-MM-DD ‖ pillarRotation)` → `mulberry32` PRNG →
  pick from filtered local action pool.
- **Salt is part of export.** Losing it changes daily actions (documented).
- "Swap today" is allowed (user autonomy) but recorded in `plan.swap_count`
  so on-device analytics can show it.

---

## F-11 — Notification honesty + auto-update

**Fix:** Local notifications only via OS APIs. Tauri updater **disabled by
default**; if enabled later, **signed releases required** (Tauri minisign).

---

## F-12 — PolyForm is not OSI-approved

**Fix:** Docs call the project **source-available / fair-source**, never
"open source." Package-registry and enterprise-scanner blocks are
acknowledged in `COMMERCIAL.md`.

---

## F-13 — Local DB encryption not addressed

**Fix:** Local IndexedDB is **not** additionally encrypted (OS full-disk
encryption is the boundary). **Exports are encrypted.** Threat model
documented in `SECURITY.md`.

---

## F-14 — Missing schema/index/migration details

**Fix:** Dexie versioned schema with explicit indexes; migrations are
additive; `meta` table holds `schema_version` and `app_version`.

---

## F-15 — CI didn't test offline

**Fix:** Playwright job:

```ts
const context = await browser.newContext();
await context.setOffline(true);
// first launch → onboarding → complete action → export → reload → import
```

Fails the build on any network request via `context.on('request', …)`.

---

## F-16 — Emails on `*.github.io` do not work

**Issue:** `security@drsamonline.github.io` cannot receive mail —
GitHub owns the domain and does not provide inboxes.

**Fix:** All contact addresses use a real email:
**sohilmomin2000@gmail.com**, with subject-line tags
(`[SECURITY]`, `[LICENSING]`, `[TRADEMARK]`, `[BUG]`, `[CLA]`) for routing.

---

## F-17 — Legal entity vs. individual contributor

**Issue:** `CLA.md` needs a named entity that can receive a copyright
relicense. Using "the Project Owner" avoids over-committing to a company
structure that does not exist yet.

**Fix:** `CLA.md` names **DR SOHIL MOMIN** as the Project Owner.
`COMMERCIAL.md` and `TRADEMARK.md` use the same name. Governing law:
**Republic of India**.

---

## F-18 — Commercial pricing placeholder

**Issue:** Placing arbitrary numbers in `COMMERCIAL.md` creates accidental
commitments.

**Fix:** Use **"Contact for pricing"** with an enquiry flow. Each quote is
handled per organization.

---

## F-19 — Repo URL placeholder

**Issue:** Hard-coding a repo URL that does not exist yet creates broken
links.

**Fix:** Omit the repo URL from public docs. Add it once the repository is
published.

---

## F-20 — Nested code fences broke Markdown rendering

**Issue:** Files that contain JSON or TypeScript code blocks inside a
Markdown fenced block (like this one) broke the outer wrapper when copied.

**Fix:** All deliverables are wrapped in **four-backtick** fences, and nested
code blocks use three backticks or plain indentation. See `AGENTS.md` §7 for
the rule ("no nested triple-backtick fences").

---

## Verification — 2026-12-13, the fleet-side four checked against the code

The sentence below this section used to say every finding was "either fixed or
explicitly deferred". That was a claim about the *document*, not about the
repository, and nobody had checked the repository. Five of the six were already
done; **one was not**, and it was the one whose own fix said "add it once the
repository is published".

| Finding | State | Evidence, read on 2026-12-13 |
|---|---|---|
| **F-12** PolyForm is not OSI-approved | **closed** | `FAQ.md:30` answers "Is DailyForge open source?" with "**No.** It is source-available under the PolyForm Noncommercial License 1.0.0", and `README.md:19` repeats it. A grep for "open source" across the docs finds only that question |
| **F-13** local DB encryption | **closed** | `SECURITY.md:8` opens with the threat model: local data behind OS full-disk encryption, "the app does not additionally encrypt at rest" (`SECURITY.md:160`), exports are Argon2id + AES-256-GCM (`SECURITY.md:13`, `:164`), salt travels in every export (`:19`), and `:167` answers "why not encrypt the local DB" |
| **F-15** CI didn't test offline | **closed** | `e2e/offline.spec.ts` drives first action → encrypted export → wipe → restore with `context.setOffline(true)` and fails on any request via `page.on('request')`; `.github/workflows/ci.yml:99` runs `pnpm test:e2e`, which includes it. **Not observed running** — `gh api` on `actions/runs` is 403 for the token a sandbox uses, so the workflow is verified as written, not as executed |
| **F-17** legal entity vs individual | **closed** | `CLA.md:6` and `:22` name **DR SOHIL MOMIN** as Project Owner; `COMMERCIAL.md:8`, `:151` and `TRADEMARK.md:5`, `:53`, `:74` use the same name; governing law is the **Republic of India** in `CLA.md:122`, `COMMERCIAL.md:193` and `TRADEMARK.md:133` |
| **F-18** pricing placeholder | **closed** | `COMMERCIAL.md:54` says "**Pricing: Contact for pricing.**" and no figure appears anywhere in the file |
| **F-19** repo URL placeholder | **was open — fixed here** | The repository is public (`drsamonline/dailyforge`, `private: false`), so the condition its own fix set — "add it once the repository is published" — had been met, and the URL appeared in no public document. `README.md:20` and the Contact block at `:170` now carry it |

**Why it went unnoticed:** F-19's fix was conditional on an event, and nothing
watched for the event. A "deferred until X" item needs a test or a reminder, not
a sentence, or it is forgotten the moment X happens.

## Summary

Every finding above is either fixed in the current docs or explicitly
deferred with a documented reason — **and, for F-12, F-13, F-15, F-17, F-18 and
F-19, checked against the code on 2026-12-13** (table above). If a future change
reopens one of these issues, it requires an **ADR** and sign-off by the Project
Owner.

---

## Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`, `[BUG]`, `[CLA]`.