# DailyForge — Locked Plan v2

**Owner:** DR SOHIL MOMIN
**Website:** https://drsamonline.github.io
**Contact:** sohilmomin2000@gmail.com
**License:** PolyForm Noncommercial 1.0.0 (code) + commercial license (orgs)

---

## 1. One-liner

One tiny, science-backed action per day to improve **Speed, Strength,
Activity, Health, and Cognition** — tracked on a vivid, animated, offline-only
dashboard.

---

## 2. Hard constraints (non-negotiable)

1. **Offline-first, server-zero.** No accounts, no runtime network, no
   telemetry, no analytics, no crash reporting.
2. **Works from first launch in airplane mode.**
3. **All user data stored locally** (IndexedDB via Dexie).
4. **Export/import** = single encrypted file (Argon2id + AES-256-GCM).
5. **Deterministic daily action** from local salt + date + PRNG.
6. **Visual + animated + accessible** (WCAG 2.2 AA, reduced-motion parity).
7. **License:** PolyForm Noncommercial 1.0.0 (code); free app; commercial
   license for organizations.

---

## 3. Tech stack (locked)

| Layer         | Choice |
|---------------|--------|
| UI framework  | Svelte 5 (runes) + SvelteKit 2, `adapter-static`, SPA mode |
| Language      | TypeScript (strict) |
| Desktop       | Tauri 2.x |
| Mobile        | Capacitor (Android first, iOS second) |
| Storage       | Dexie 4 (IndexedDB) — one adapter across all targets |
| Charts        | uPlot + custom SVG radar |
| Animation     | Svelte transitions + GSAP (no Lottie by default) |
| Audio         | Howler.js (bundled) |
| Crypto        | WebCrypto (AES-GCM) + `hash-wasm` (Argon2id) |
| Validation    | Zod |
| Testing       | Vitest + Playwright (offline test) + `@axe-core/playwright` |
| Lint/format   | ESLint + Prettier + `svelte-check` |
| License lint  | `reuse` (SPDX headers) |
| CI            | GitHub Actions |

---

## 4. Delivery phases

### Phase 0 — Foundation (Week 1–2)

- Repo scaffold (pnpm workspaces).
- License files, SPDX headers, CLA, CI.
- SvelteKit SPA scaffold + Tauri shell.
- Design tokens + theme (dark "forge").
- Dexie schema + deterministic action engine + unit tests.

**Exit criteria:** CI green; determinism test passes; scaffold builds for PWA
and desktop.

### Phase 1 — MVP "Spark" (Week 3–6)

- Onboarding (10 steps, < 60 s to first action).
- Today screen (hero action card, complete, self-rate, "why it works").
- Streak + Momentum ring + 5-pillar radar.
- 10 achievements v1.
- 2 assessments (reaction, memory).
- Export/import (encrypted).
- PWA + Tauri builds.
- Offline Playwright test green.

**Exit criteria:** First launch offline → first action < 90 s; export → wipe →
import identical; a11y 0 violations on Today + Dashboard.

### Phase 2 — v1.0 "Forge" (Week 7–12)

- Adaptive difficulty engine.
- 30-day program + skill tree.
- Metal ranks + rank-up cinematics.
- 5 assessments + progress timeline.
- Sound + haptic packs.
- Local notifications (Tauri/Capacitor).
- Accessibility pass (WCAG 2.2 AA).
- 50 achievements.

**Exit criteria:** All v1 backlog items shipped; no regressions in offline or
a11y tests; bundle budgets met.

### Phase 3 — v1.5 "Craft" (Week 13–20)

- Seated/low-impact variants for every physical action.
- Themes: light + high-contrast.
- Shareable weekly recap image.
- Challenge cards (QR/image).
- Local multi-profile households.
- Localization scaffolding (i18n).
- PDF report export.

**Exit criteria:** Every physical action has a seated variant; i18n framework
in place; PDF export works offline.

### Phase 4 — v2.0 "Guild" (Week 21+)

- Optional LAN peer sync (WebRTC, opt-in, off by default).
- Action packs / theme packs import (manual file, Zod-validated).
- Research export mode (anonymized, manual).
- F-Droid-friendly build.

**Exit criteria:** LAN sync off by default and clearly documented; pack imports
validated and tested.

### Phase 5 — Commercial track (parallel from Phase 2)

- `COMMERCIAL.md` terms finalized (pricing: contact for pricing).
- White-label build flag (`--features commercial-build`).
- Clinic/gym offline dashboard variant.
- Response templates for `[LICENSING]` enquiries.

---

## 5. Success metrics (on-device only, never transmitted)

- Time-to-first-action (target < 60 s).
- D1 / D7 / D30 retention (shown to the user as *their* stat).
- Actions completed per week.
- 30-day assessment delta.
- Streak length distribution.
- Swap frequency.

All metrics are computed locally and displayed only to the user. No telemetry.

---

## 6. Locked decisions log

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | Svelte 5 + SvelteKit 2 | Bundle size, runes, animation performance |
| Storage | Dexie (IndexedDB) | Avoids SQLite-WASM COOP/COEP trap; see `AUDIT.md` F-01 |
| Animation library | Svelte transitions + GSAP | No Lottie by default; bundle budget; see `AUDIT.md` F-08 |
| Contributor terms | CLA (not DCO) | Dual-licensing requires relicensing rights; see `AUDIT.md` F-04 |
| Desktop shell | Tauri 2 | Small binaries, deny-by-default capabilities |
| Mobile shell | Capacitor | Reuses web code; local notifications available |
| PWA status | Best-effort | Notifications limitation; see `AUDIT.md` F-03 |
| Local DB encryption | Not encrypted at rest | OS full-disk encryption is the boundary; see `AUDIT.md` F-13 |
| Update mechanism | Disabled by default | Signed releases only if enabled; see `SECURITY.md` |
| License | PolyForm Noncommercial 1.0.0 | Free for individuals; commercial for orgs |
| Maintainer model | Single person | Response times may vary; documented in `README.md` |

---

## 7. Scope boundaries (what DailyForge is NOT)

- **Not** a medical device or diagnostic tool.
- **Not** a social network.
- **Not** a cloud service.
- **Not** an account-based product.
- **Not** a wearable data hub (v1).
- **Not** a calorie/macro tracker.
- **Not** a habit tracker for arbitrary user-defined habits (v1).

These may be reconsidered in future phases with an ADR, but are out of scope
for v1.

---

## 8. Risks and mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Prediction/adaptation accuracy | Low adherence | Start as risk-finding, not precise forecasting; "Too easy/Too hard" self-rating |
| Retention | Low engagement | Tiny actions, vivid dashboard, streaks + achievements, reduced-motion parity |
| Bundle size | Slow load | Strict budgets; no Lottie; lazy-load heavy assessment modules |
| Notification reliability (PWA) | Missed reminders | Honest platform matrix; recommend desktop/mobile builds for closed-app reminders |
| PolyForm NC not OSI-approved | Enterprise adoption friction | Commercial license path; compliance statement available on request |
| Single-maintainer bandwidth | Slow reviews | Small PRs preferred; CLA bot automates legal check; documented in FAQ |
| Crypto misuse | Data loss | Strict parameters; fail-closed import; unit tests for tamper cases |
| Determinism bugs | User confusion | Unit tests across runs and platforms; salt included in export |

---

## 9. Definition of Done (every phase)

- [ ] All Phase exit criteria met.
- [ ] CI green (lint, unit, offline E2E, a11y, bundle budget, `reuse lint`,
      `cargo deny`).
- [ ] Docs updated (README, FAQ, SECURITY if scope changed).
- [ ] SPDX headers on all new files.
- [ ] No runtime network calls (CI grep + Playwright offline test).
- [ ] No CSP or Tauri capability weakening without an ADR.

---

## 10. Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`, `[BUG]`, `[CLA]`.