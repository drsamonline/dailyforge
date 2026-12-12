# AGENTS.md — Instructions for Coding Agents

**Owner:** DR SOHIL MOMIN
**Website:** https://drsamonline.github.io
**Contact:** sohilmomin2000@gmail.com

This file tells coding agents how to work on DailyForge.
Read this file before you change the code.
Also read `PLAN.md`, `ARCHITECTURE.md`, and `SECURITY.md`.

---

## 1. What DailyForge is

DailyForge is a wellness app.
The app gives one small action for each day.
The action improves five areas: Speed, Strength, Activity, Health, and Cognitive.
The app runs offline.
The app uses no server.
The app uses no accounts.
The app uses no telemetry.

---

## 2. Rules you must always follow

1. **Do not use the network at runtime.**
   Do not use `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or
   `navigator.sendBeacon`.
   This rule applies to `apps/web/src` and `packages/*`.

2. **Do not use `innerHTML`, `{@html}`, `eval`, `new Function`, or
   `setTimeout(string)`.**

3. **Do not add analytics, telemetry, crash reporters, or accounts.**

4. **Store all user data in Dexie (IndexedDB).**
   Do not add a backend.
   Do not add a sync server.

5. **Validate all external input with Zod.**
   This rule applies to import files, custom actions, notes, and settings.

6. **Encrypt all exports with Argon2id and AES-256-GCM.**
   See `ARCHITECTURE.md` for the parameters.

7. **Keep the CSP `connect-src 'none'`.**
   Do not weaken the CSP.
   Any change needs an ADR and sign-off by the Project Owner.

8. **Keep Tauri capabilities at deny-by-default.**
   Do not add `http:*`, `shell:*`, `process:*`, `updater:*`, or `opener:*`.

9. **Put an SPDX header on every new source file:**
   `// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0`

10. **Give every animation a `prefers-reduced-motion` equivalent.**

---

## 3. Set up the project

Run these commands in order:

```
pnpm install
pnpm dev           # web (PWA) dev server on 127.0.0.1:5173
pnpm build         # static PWA build -> apps/web/build
pnpm preview       # serve the build on 127.0.0.1:4173
pnpm test          # Vitest (core, content, crypto, storage)
pnpm test:e2e      # Playwright: offline, a11y, bundle budgets (builds first)
pnpm lint          # ESLint (TypeScript/JavaScript)
pnpm check         # svelte-check (types in .svelte and .ts)
pnpm check:bundle  # 30 MB PWA / 350 KB JS first-load budgets
pnpm check:spdx    # SPDX header on every source file
pnpm tauri:dev     # Tauri desktop dev (needs a Rust toolchain)
```

SvelteKit 3 configuration lives in `apps/web/vite.config.ts`; there is no
`svelte.config.js` any more. `pnpm dev` blocks Vite's HMR websocket on purpose
(`connect-src 'none'`), so edit and reload.

---

## 4. Understand the repo

| Path | What it holds |
|------|----------------|
| `apps/web` | SvelteKit SPA. The main UI. |
| `apps/desktop` | Tauri 2 shell. |
| `apps/mobile` | Capacitor shell. |
| `packages/core` | Domain logic: PRNG, action engine, scoring. **No DOM access.** |
| `packages/storage` | Dexie schema and repositories. |
| `packages/crypto` | Export and import encryption. |
| `packages/ui` | Svelte components and design tokens. |
| `packages/content` | Action catalog, citations, and copy. |

---

## 5. Follow the coding standards

- **Use TypeScript in strict mode.**
  Set `noUncheckedIndexedAccess: true` and `noImplicitAny: true`.

- **Do not use `any`.**
  Use `unknown` and Zod at boundaries.

- **Use Svelte 5 runes.**
  Use `$state`, `$derived`, and `$effect`.
  Do not use legacy stores where runes are enough.

- **Configure SvelteKit for static export.**
  Set `export const ssr = false;` and `export const prerender = false;` in the
  root `+layout.ts`.
  Use `adapter-static` with `fallback: 'index.html'`.

- **Write one component per file.**
  Put `<script lang="ts">` first.
  Type all props.

- **Use design tokens.**
  Get colors, spacing, and fonts from `packages/ui/tokens.ts`.
  Do not hard-code colors, spacing, or fonts.

- **Use local state and Svelte stores.**
  Do not use Redux, Zustand, or MobX.

- **Import with absolute paths.**
  Use `$lib` for the web app.
  Use package names for workspace packages.

- **Do not swallow errors.**
  Log errors locally.
  Do not log errors to a remote service.

- **Always `await` promises.**
  Do not fire and forget in critical paths.

- **Prefer early returns.**
  Do not nest conditionals when early returns are clearer.

---

## 6. Test before you merge

You must add these tests for every change:

- **Unit tests** for every new function in `packages/core` and
  `packages/storage`.
- **Determinism test.**
  The same salt, date, and pillar must give the same action.
  The test must run across platforms.
- **Offline test.**
  Set `context.setOffline(true)` in Playwright.
  Run this flow: first launch → onboarding → first action → export → reload
  → import.
  The test must fail on any network request.
- **a11y test.**
  Run `@axe-core/playwright` on the Today and Dashboard screens.
  The result must be 0 violations.
- **Bundle budget test.**
  The PWA build must stay under 30 MB gzipped.
  The JS first-load must stay under 350 KB gzipped.
- **Crypto tests.**
  Test these cases: round-trip, tampered ciphertext, tampered tag, wrong
  passphrase, wrong salt, oversized file, and invalid schema.

---

## 7. Use the commit and PR conventions

- **Use Conventional Commits:** `feat:`, `fix:`, `chore:`, `docs:`, `test:`,
  `refactor:`, `perf:`.
- **Make one logical change per PR.**
- **Fill the PR template.** It must include:
  - **Offline verified? Y/N**
  - **a11y verified? Y/N**
  - **Bundle delta: ± X KB**
- **Sign all commits** with GPG or SSH.
- **Sign the CLA** before merge. A bot checks this.

---

## 8. Do not do these things

Do not do any item on this list. The Project Owner will reject the PR.

- Add a login, account, or cloud sync.
- Add analytics, Sentry, PostHog, or any remote logger.
- Weaken the CSP or add `connect-src` domains.
- Add `http:*` or `shell:*` to Tauri capabilities.
- Use `innerHTML` or `{@html}` for user content.
- Ship a flat or static dashboard screen.
- Add Lottie, Three.js, or heavy 3D libraries without an ADR and a budget
  review.
- Hard-code colors, spacing, or fonts outside the token file.
- Commit without an SPDX header.
- Merge a PR with a failing offline test.
- Rename or redefine a locked decision from `PLAN.md` without an ADR.

---

## 9. Ask when you are unsure

- Open a GitHub Discussion with the tag `adr` before you make an architectural
  change.
- Make small PRs.
- Ask before large refactors.
- Prefer deletion over abstraction.
- Prefer simple over clever.
- If a decision conflicts with `PLAN.md`, `ARCHITECTURE.md`, or `SECURITY.md`,
  follow the docs.
- If two docs conflict, ask the Project Owner.

---

## 10. Check that your work is done

Your work is done when all items are true:

- [ ] All tests pass: unit, offline E2E, and a11y.
- [ ] Lint passes.
- [ ] Bundle budgets pass.
- [ ] New files have SPDX headers.
- [ ] The PR template is filled.
- [ ] Docs are updated if a public interface changed.
- [ ] No new dependency was added without review.
- [ ] The CLA is signed.

---

## 11. Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Use these subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`,
`[BUG]`, `[CLA]`.