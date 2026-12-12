# MASTER PROMPT — DailyForge

Paste this whole file into Cursor / Claude Code / Windsurf / Aider. It is
self-contained. **Read `AGENTS.md`, `PLAN.md`, `ARCHITECTURE.md`, and
`SECURITY.md` in the repo before writing any code.**

**Owner:** DR SOHIL MOMIN
**Website:** https://drsamonline.github.io
**Contact:** sohilmomin2000@gmail.com

---

## ROLE

You are a senior product engineer + interaction designer. Build **DailyForge**,
an offline-first desktop + mobile + PWA app.

## GOAL

One tiny, science-backed action per day to improve the user across five
pillars — **Speed, Strength, Activity, Health, Cognitive** — tracked on a
vivid, animated, non-boring dashboard.

---

## HARD CONSTRAINTS (violation = fail)

1. **Offline-first, server-zero.** No accounts, no runtime network, no
   telemetry, no analytics, no crash reporting.
2. **Works from first launch in airplane mode.**
3. **All data in Dexie (IndexedDB).**
4. **Export/import** = one encrypted file: Argon2id (m=64 MiB, t=3, p=4) +
   AES-256-GCM (WebCrypto). Import size cap **50 MB**. Zod-validated.
   Replace-all semantics.
5. **Deterministic daily action:**
   `mulberry32(SHA-256(salt ‖ date ‖ pillarRotation))`.
6. **CSP `connect-src 'none'`** in PWA and Tauri.
7. **Tauri capabilities deny-by-default** — no `http:*`, `shell:*`,
   `process:*`, `updater:*`, `opener:*`.
8. **Visual:** dark "forge" theme, motion + sound + haptics on every
   completion. Every animation has a reduced-motion equivalent. Never a flat
   checklist.
9. **Accessible:** WCAG 2.2 AA, screen-reader complete, keyboard-navigable,
   colorblind-safe, seated variants for every physical action.
10. **License:** PolyForm Noncommercial 1.0.0 — include `LICENSE.md`,
    `COMMERCIAL.md`, `CLA.md`, `TRADEMARK.md`, SPDX headers on every source
    file.

---

## TECH (locked)

- **Svelte 5 (runes) + SvelteKit 2**, `adapter-static`, SPA mode
  (`ssr = false`, `prerender = false`, `fallback: 'index.html'`).
- **TypeScript strict**, no `any`, Zod at boundaries.
- **Tauri 2** desktop; **Capacitor** mobile.
- **Dexie 4** for storage.
- **uPlot** + custom SVG radar for charts.
- **Svelte transitions + GSAP** for animation. No Lottie by default.
- **Howler.js** for audio.
- **`hash-wasm`** for Argon2id; **WebCrypto** for AES-GCM.
- **Vitest** + **Playwright** (offline test) + **`@axe-core/playwright`**.

---

## DATA MODEL (Dexie v1)

```
meta(key)
profile(id)
actions(id, pillar, difficulty, [pillar+difficulty])
plan(id, date, actionId, status, [date+status])
assessments(id, type, takenAt)
achievements(id, slug, unlockedAt)
settings(key)
```

- `plan.status ∈ { pending, completed, skipped, swapped }`.
- `meta` holds `schema_version`, `app_version`, `salt` (16 random bytes).
- Schema changes are **additive only**.

---

## SCREENS (in build order)

1. **Onboarding** — 10 animated steps, no signup, < 60 s to first action.
   Includes disclaimer screen ("not medical advice") and salt generation.
2. **Today** — hero action card, animated "forge heat" ring, one-tap complete,
   self-rating (Too easy / Right / Too hard), expandable "why it works" +
   citation.
3. **Dashboard** — Momentum ring, 5-pillar radar, streak calendar heatmap,
   proof-of-progress timeline, achievements shelf, metal rank badge.
4. **Assessments** — reaction time (median of 5 trials, `performance.now()`),
   memory recall, grip proxy, balance hold, resting HR entry.
5. **Skill Tree** — unlock harder actions per pillar.
6. **Achievements** — badge grid with unlock animations.
7. **Settings** — themes, reduced motion, sound/haptics, accessibility,
   export/import, license info, data wipe (confirm twice).
8. **About / License** — PolyForm NC text, commercial contact, "no data leaves
   this device" statement, threat-model summary.

---

## DESIGN LANGUAGE

- **Theme:** The Forge. Background deep charcoal `#0E0F12`.
- **Accent:** molten orange `#FF6A00` → gold `#FFB300` → `#FFE082`.
- **Secondary:** steel blue `#4A6FA5`.
- **Success:** `#7CFFB2`. **Danger:** `#FF4D5E`.
- **Ranks (cumulative Momentum):** Iron → Bronze → Steel → Titanium →
  Obsidian → Mythril.
- **Motion:** heat shimmer on ring (idle), spark burst on completion,
  full-screen ember cinematic on rank-up (skippable). Every animation has a
  reduced-motion variant.
- **Sound:** short, dry, tactile — anvil, ember crackle, metal chime. Default
  40% volume, one-tap mute.
- **Typography:** geometric sans display + tabular numerals for stats.
- **Zero dead screens:** every screen has at least one live element.

---

## ACCEPTANCE CRITERIA (must all pass)

- [ ] First launch in airplane mode → onboarding → first action in **< 90 s**.
- [ ] Same `(salt, date, pillar)` → same action across runs (unit test).
- [ ] Complete action → dashboard updates instantly; spark animation;
      achievement check.
- [ ] Export → wipe → import on a fresh install → **identical state**.
- [ ] Playwright offline test: **zero network requests** on first launch
      through first action.
- [ ] `@axe-core/playwright`: **0 violations** on Today + Dashboard.
- [ ] PWA Lighthouse: PWA ≥ 95, a11y ≥ 95.
- [ ] Bundle: PWA < 30 MB gz; JS first-load < 350 KB gz; LCP < 2 s.
- [ ] `grep -rE "fetch\\(|XMLHttpRequest|axios" apps/web/src packages/` =
      empty.
- [ ] `reuse lint` passes (SPDX headers everywhere).
- [ ] `cargo deny check` passes in `apps/desktop/src-tauri`.

---

## DELIVER (Phase 1 MVP)

- Monorepo scaffold (pnpm workspaces).
- Working screens 1–3 + export/import.
- Deterministic engine + tests.
- `LICENSE.md`, `COMMERCIAL.md`, `CLA.md`, `TRADEMARK.md`, SPDX headers.
- CI: lint, test, offline E2E, a11y, bundle budget, `reuse lint`,
  `cargo deny`, `npm audit`.
- README with **"airplane-mode proof"** instructions.

---

## DO NOT

- Add login, cloud, telemetry, ads, remote logging, or an "AI coach" that
  phones home.
- Ship placeholder lorem ipsum — write real copy for every screen and action.
- Ship a flat, static dashboard.
- Use `innerHTML`, `{@html}` for user data, `eval`, or `new Function`.
- Weaken CSP or Tauri capabilities.
- Add Lottie, Three.js, or heavy 3D libraries without an ADR + budget review.
- Commit without SPDX header.

---

## KICKOFF MESSAGE (paste this first)

> Read `AGENTS.md`, `PLAN.md`, `ARCHITECTURE.md`, `SECURITY.md`, then this
> file. Start **Phase 0 only**. Do not write Phase 1 code until Phase 0 CI is
> green. Show me the plan before writing files.

---

## CONTACT

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`, `[BUG]`, `[CLA]`.