# DailyForge

<!-- visual:start -->
<p align="center">
  <img src="assets/readme/card.svg" alt="dailyforge: DailyForge - one tiny, science-backed action per day. Offline-first PWA." width="100%">
</p>
<!-- visual:end -->

**One tiny, science-backed action per day** to make you faster, stronger, more
active, healthier, and cognitively sharper — tracked on a vivid, animated,
**offline-only** dashboard.

- No accounts.
- No cloud.
- No telemetry.
- No network calls at runtime.
- Works from first launch in airplane mode.
- Free for individuals, students, educators, researchers, and nonprofits.
- Source-available under **PolyForm Noncommercial 1.0.0**.
- The source: **[github.com/drsamonline/dailyforge](https://github.com/drsamonline/dailyforge)**

---

## Status

**Pre-alpha, Phase 1 complete.** The build is green and every MVP screen works.
The catalog holds 45 tasks — three per pillar at each difficulty, split into
physical, mental and mindfulness work — each with an explicit "what to do"
list. Every MVP screen works:
onboarding, Today, the task library, dashboard, assessments (reaction + memory),
achievements, skill tree and Settings (encrypted export/import/wipe). The
deterministic engine, Dexie layer, action catalog, encrypted export/import and
offline service worker are all in place. See `PLAN.md` for the remaining
roadmap and `ADR.MD` for decisions taken after the plan was locked.

---

## Documents (read in this order)

| # | File | Purpose |
|---|------|---------|
| 1 | `README.md` | This file. Entry point. |
| 2 | `LICENSE.md` | PolyForm Noncommercial 1.0.0 (code license). |
| 3 | `CLA.md` | Contributor License Agreement (dual-licensing). |
| 4 | `COMMERCIAL.md` | Commercial use terms + pricing. |
| 5 | `TRADEMARK.md` | Name + logo policy. |
| 6 | `FAQ.md` | User + contributor FAQ. |
| 7 | `PLAN.md` | Product plan, phases, locked decisions. |
| 8 | `ARCHITECTURE.md` | Stack, schema, CSP, testing, CI. |
| 9 | `SECURITY.md` | Threat model, invariants, crypto params. |
| 10 | `AGENTS.md` | Coding-agent rules (read before any code). |
| 11 | `MASTER_PROMPT.md` | One-shot prompt for coding agents. |
| 12 | `AUDIT.md` | Audit findings and fixes applied to the plan. |
| 13 | `ENHANCEMENTS.md` | Full backlog (MVP → v2). |
| 14 | `ADR.MD` | Architecture decision records (post-plan decisions). |

---

## Core principles

1. **Offline-first, server-zero.** No runtime network. No accounts. No telemetry.
2. **One action a day.** 2–10 minutes. Never more.
3. **Visual and alive.** Motion, colour, sound, haptics on every completion.
4. **Data is yours.** Local only. Encrypted export/import.
5. **Science-labelled.** Every action shows a one-line "why it works" + citation.
6. **Accessible.** WCAG 2.2 AA. Reduced-motion parity. Seated variants.

---

## Tech stack (locked)

- **UI:** Svelte 5 (runes) + SvelteKit 2, `adapter-static`, SPA mode.
- **Language:** TypeScript (strict).
- **Desktop:** Tauri 2.
- **Mobile:** Capacitor (Android first, iOS second).
- **Storage:** Dexie 4 (IndexedDB) — one layer across all targets.
- **Charts:** uPlot + custom SVG radar.
- **Animation:** Svelte transitions + GSAP (no Lottie by default).
- **Audio:** Howler.js.
- **Crypto:** WebCrypto (AES-256-GCM) + `hash-wasm` (Argon2id).
- **Validation:** Zod.
- **Testing:** Vitest + Playwright (offline test) + `@axe-core/playwright`.

---

## Quick start (for developers)

    pnpm install
    pnpm dev           # web app dev server (http://127.0.0.1:5173)
    pnpm build         # static PWA build -> apps/web/build
    pnpm preview       # serve the build (http://127.0.0.1:4173)
    pnpm test          # Vitest: core, content, crypto, storage
    pnpm test:e2e      # Playwright: offline, a11y, bundle budgets
    pnpm lint          # ESLint
    pnpm check         # svelte-check (types)
    pnpm check:bundle  # bundle budgets
    pnpm check:spdx    # SPDX headers on every source file
    pnpm tauri:dev     # desktop shell (needs a Rust toolchain)

Note: in dev the app's CSP blocks Vite's HMR websocket, so edit and reload
rather than expecting hot-swap. `pnpm dev` also cannot be used offline — the
production build plus its service worker can.

---

## Verify the "no network" claim

1. Build the PWA: `pnpm build:web`.
2. Serve locally: `pnpm preview`.
3. Open DevTools → Network → set to **Offline**.
4. Reload. Complete onboarding. Complete an action. Export. Import.
5. The Network panel must show **zero** runtime requests. (SvelteKit attempts
   one same-origin `/_app/version.json` check on window focus; the CSP blocks
   it. See `ADR.MD` ADR-001.)
6. Or run `pnpm test:e2e` — the Playwright offline test fails on any other
   runtime request, and covers first action → export → wipe → offline reload →
   import.

---

## Airplane-mode proof (for humans)

1. Install the PWA or desktop build.
2. Turn on airplane mode **before** first launch.
3. Onboard → complete first action → view dashboard → export a backup.
4. Everything works.

If anything fails, it is a bug. Open an issue.

---

## Licence summary

- **Code:** PolyForm Noncommercial 1.0.0 — see `LICENSE.md`.
- **App:** Free for individuals, students, educators, researchers, nonprofits.
- **Commercial use:** Contact the Project Owner for a commercial licence — see
  `COMMERCIAL.md`.
- **Trademark:** "DailyForge" name and logo are **not** covered by the code
  licence — see `TRADEMARK.md`.
- **Not open source.** This is **source-available / fair-source**.

---

## Contributing

Read `AGENTS.md` and `CLA.md` first. Every contribution requires:

- A signed CLA.
- SPDX headers on every new file.
- Passing CI: lint, unit tests, offline E2E, a11y, bundle budget, `reuse lint`,
  `cargo deny`.

Small PRs. One logical change each. Ask before large refactors.

This is a single-maintainer project. Response times may vary.

---

## Disclaimer

DailyForge is a self-improvement tool. It is **not** medical advice, diagnosis,
or treatment. Consult a qualified professional before starting any new physical
or cognitive program.

---

## Contact

- **Email:** sohilmomin2000@gmail.com
- **Source:** https://github.com/drsamonline/dailyforge
- **Website:** https://drsamonline.github.io

For security issues, use the email above with the subject line
`[SECURITY] DailyForge`.

## Tests

`node test-node.js` runs the vitest suite and prints the total, which is the number this section states:

```
node test-node.js
108 passed, 0 failed
```