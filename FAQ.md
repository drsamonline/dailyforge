# DailyForge — Frequently Asked Questions

---

## General

### What is DailyForge?

DailyForge is an **offline-first** app that gives you **one tiny,
science-backed action per day** across five pillars — Speed, Strength,
Activity, Health, and Cognitive — tracked on a vivid, animated dashboard.

The goal is sustainable daily improvement, not overwhelming workout plans.

### Who is it for?

- Individuals who want to improve their physical and cognitive performance
  without a big time commitment.
- Students, researchers, and educators.
- Nonprofits and public health organizations.
- Anyone who values privacy and offline-first software.

### Is it free?

Yes. The app is **free for individuals, students, educators, researchers,
nonprofits, and government (non-revenue) use**, forever.

There are no accounts, no ads, no telemetry, and no upsells inside the app.

### Is DailyForge open source?

No. It is **source-available** under the **PolyForm Noncommercial License
1.0.0**. The code is public and free for noncommercial use. Commercial use
requires a paid license. See `COMMERCIAL.md`.

---

## Privacy & data

### Does the app send my data anywhere?

**No.** There are no runtime network calls. Data lives in your device's local
IndexedDB. Backups are encrypted files **you** control. See `SECURITY.md`.

### What data does DailyForge store?

Locally, on your device:

- Your profile (goals, constraints, preferences).
- Your daily actions and completion status.
- Your assessment results.
- Your achievements and streak.
- App settings.

Nothing is transmitted off-device.

### Can I export my data?

Yes. Settings → Export creates a single encrypted file using
**Argon2id + AES-256-GCM**. You choose the passphrase and where to save the
file.

### Can I import my data on another device?

Yes. Settings → Import. The file must be decrypted with the same passphrase
used at export.

### What happens if I forget my export passphrase?

The export **cannot** be decrypted. There is no recovery. This is a deliberate
security property. Store the passphrase in a password manager.

### What happens if I lose my `salt`?

The salt lives inside the app's local data and inside every export. If both
are lost, the deterministic daily action stream restarts from a new salt. Your
historical data is unaffected.

### Can I sync between devices?

Not in v1. There is no sync server. You can export an encrypted file from one
device and import it on another manually.

Optional LAN sync is planned for v2 (opt-in, off by default).

### How do reminders work if there's no server?

| Platform | App open | App closed |
|----------|----------|------------|
| PWA (browser) | ✅ | ❌ |
| Tauri (desktop) | ✅ | ✅ (OS notifications) |
| Capacitor (Android) | ✅ | ✅ (local notifications) |
| Capacitor (iOS) | ✅ | ✅ (local notifications) |

- **Desktop and mobile builds** use OS-level local notifications that work
  even when the app is closed.
- **PWA in a browser** notifications only fire while the app is open. This is
  a browser limitation (no push server). Set expectations in-app.

### How do I verify the "no network" claim myself?

1. Build the PWA (`pnpm build:web`) or install the desktop build.
2. Open DevTools → Network → check **Offline**.
3. Reload. Onboard. Complete an action. Export. Import.
4. The Network panel should show **zero** requests beyond the initial asset
   load.
5. Or run `pnpm test:e2e` — the offline Playwright test fails on any request.

---

## Science & safety

### Is DailyForge medical advice?

**No.** DailyForge is a self-improvement tool. It is **not** medical advice,
diagnosis, or treatment.

Consult a qualified professional before starting any new physical or cognitive
program, especially if you have a medical condition, injury, or are pregnant.

This disclaimer is shown at onboarding and lives in Settings → About.

### Where do the "why it works" citations come from?

Each action in the catalog includes a one-line explanation and a citation to
the underlying research or established protocol. Citations are visible in the
app and in `packages/content`.

### What if an action hurts?

Stop immediately. Use the **"Too hard"** self-rating, which scales future
actions down. If pain persists, consult a medical professional.

### Are there seated or low-impact variants?

Yes. **Every physical action** has a seated and/or low-impact variant for
accessibility. You can set mobility preferences during onboarding.

### Is the reaction-time test accurate?

The reaction-time test uses `performance.now()` and takes the **median of 5
trials** to reduce noise. Browser timing granularity is around **16 ms**, so
treat small differences as noise and look at trends over weeks, not single
sessions. The app displays results in ms rounded to the nearest ms.

---

## Licensing & commercial use

### Why is the license "noncommercial"?

So that individuals get the app free, while organizations that benefit
commercially contribute back. This funds maintenance without ads, telemetry, or
subscriptions.

### Can I use DailyForge at my company?

Only with a **commercial license**. Contact **sohilmomin2000@gmail.com** with
the subject line `[LICENSING]`. See `COMMERCIAL.md`.

### Can I fork DailyForge?

Yes, for noncommercial purposes, under the PolyForm Noncommercial License
1.0.0. You **must rebrand** — new name, new logo, clear statement that your
fork is not affiliated with DR SOHIL MOMIN. See `TRADEMARK.md`.

### Can I sell a product built on DailyForge?

Not without a commercial license. Contact **sohilmomin2000@gmail.com** with the
subject line `[LICENSING]`.

### How much does a commercial license cost?

**Contact for pricing.** Each license is quoted individually based on
organization size, intended use, deployment scale, and support requirements.
See `COMMERCIAL.md`.

---

## Contributing

### Can I contribute?

Yes — under the **Contributor License Agreement** (`CLA.md`). Contributions
must include SPDX headers and must pass CI (lint, tests, offline E2E, a11y,
bundle budget, `reuse lint`, `cargo deny`).

### Why a CLA instead of a DCO?

DailyForge uses dual licensing (PolyForm NC + commercial). Dual licensing
requires the Project Owner to have the right to relicense every contribution.
A DCO does not grant that right. See `CLA.md` for details.

### How responsive is the maintainer?

This is a **single-person project**. Response times may vary. Small, focused
PRs are reviewed faster than large refactors.

### What languages/tools do I need?

- Node.js (LTS) + pnpm.
- Rust (for Tauri desktop builds).
- Android Studio / Xcode (for mobile builds, later phases).

See `AGENTS.md` for coding standards and `MASTER_PROMPT.md` for the agent
kickoff prompt.

---

## Platforms & tech

### What platforms are supported?

- **PWA:** any modern browser (Chromium, Firefox, Safari).
- **Desktop:** Windows, macOS, Linux (Tauri).
- **Mobile:** Android and iOS (Capacitor, later phases).

### How big is the app?

Target:

- **PWA:** < 30 MB gzipped.
- **Desktop installer:** < 60 MB.

### Does it work on old devices?

DailyForge targets modern browsers and OS versions with IndexedDB, WebCrypto,
and ES2022 support. Very old devices may not be supported.

### Does it need an internet connection to install?

- **PWA:** yes, for the initial install. After that, it works fully offline.
- **Desktop and mobile installers:** no. They include everything.

### Why Svelte and not React?

Svelte 5 (runes) gives a smaller bundle, simpler state model, and better
animation performance out of the box, which matters for an offline-first app.

### Why Dexie/IndexedDB and not SQLite?

SQLite-WASM in a PWA requires COOP/COEP headers that pure static hosting cannot
set. Dexie/IndexedDB works everywhere without special headers. See `AUDIT.md`
(F-01) for the full reasoning.

---

## Troubleshooting

### The app won't start offline on first launch

This is a bug. Please report it with:

- Platform and version.
- Browser/OS version.
- Steps to reproduce.
- Any console errors.

Email **sohilmomin2000@gmail.com** with the subject line `[BUG]`.

### My export won't import

Check:

1. The passphrase is identical to the one used at export.
2. The file was not modified after export (GCM authentication will reject
   tampered files).
3. The file size is under the 50 MB import cap.

If all three are correct and import still fails, email
**sohilmomin2000@gmail.com** with the subject line `[BUG] Export import`.

### I found a security issue

Email **sohilmomin2000@gmail.com** with the subject line `[SECURITY]`.
**Do not open a public issue for security bugs.** See `SECURITY.md`.

---

## Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Use subject-line tags for faster routing:

- `[LICENSING]` — commercial license enquiries
- `[TRADEMARK]` — name/logo use
- `[SECURITY]` — vulnerabilities
- `[BUG]` — reproducible bugs
- `[CLA]` — corporate contributor agreement