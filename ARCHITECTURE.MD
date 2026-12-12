# DailyForge — Architecture

**Owner:** DR SOHIL MOMIN
**Website:** https://drsamonline.github.io
**Contact:** sohilmomin2000@gmail.com

---

## 1. Repo layout

```
dailyforge/
├── apps/
│   ├── web/                 # SvelteKit SPA (PWA build)
│   ├── desktop/             # Tauri 2 shell (wraps web build)
│   └── mobile/              # Capacitor shell (wraps web build)
├── packages/
│   ├── core/                # domain logic (PRNG, action engine, scoring)
│   ├── storage/             # Dexie schema + repositories
│   ├── crypto/              # export/import encryption
│   ├── ui/                  # Svelte components + design tokens
│   └── content/             # action catalog, citations, copy
├── docs/
│   ├── AUDIT.md
│   ├── PLAN.md
│   ├── ARCHITECTURE.md
│   ├── SECURITY.md
│   ├── AGENTS.md
│   ├── ENHANCEMENTS.md
│   ├── COMMERCIAL.md
│   └── MASTER_PROMPT.md
├── LICENSE.md
├── CLA.md
├── TRADEMARK.md
├── FAQ.md
├── README.md
├── .reuse/dep5
├── .github/workflows/ci.yml
├── pnpm-workspace.yaml
└── package.json
```

---

## 2. Runtime topology

- **Single web bundle** consumed by PWA, Tauri webview, and Capacitor webview.
- **Zero network at runtime.** All assets bundled.
- **Dexie** is the only persistence layer.
- **No backend.** Ever.
- **Service worker** precaches the shell (PWA only). Desktop/mobile shells
  include all assets in the installer.

---

## 3. Content Security Policy

Applied in **both**:
- PWA: `<meta http-equiv="Content-Security-Policy">` in the app shell HTML.
- Tauri: `tauri.conf.json > app > security > csp`.

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
media-src 'self' blob:;
font-src 'self';
connect-src 'none';
worker-src 'self' blob:;
frame-ancestors 'none';
base-uri 'none';
form-action 'none';
object-src 'none';
```

Notes:
- `'unsafe-inline'` for styles is required by Svelte's scoped-style injection.
  Scripts remain strict (`script-src 'self' 'wasm-unsafe-eval'`).
- `'wasm-unsafe-eval'` is required to instantiate the Argon2id WebAssembly
  module from `hash-wasm`. It permits WebAssembly compilation only — it does
  **not** enable `eval()` or `new Function`. Without it every encrypted
  export fails. See `ADR.MD` ADR-007.
- `connect-src 'none'` is the load-bearing control — it blocks all runtime
  network calls at the browser/webview level.
- `worker-src 'self' blob:` is required for the Argon2 WASM worker.

---

## 4. Tauri capabilities

Tauri 2 uses deny-by-default capabilities.
`apps/desktop/src-tauri/capabilities/default.json` currently grants
`core:default` only:

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": ["core:default"]
}
```

`dialog:allow-save`, `dialog:allow-open`, `fs:allow-appdata-read-recursive`,
`fs:allow-appdata-write-recursive` and `notification:default` are added only
together with their plugins (`tauri-plugin-dialog`, `tauri-plugin-fs`,
`tauri-plugin-notification`). Granting a permission without its plugin is a
build error, so the reduced list is the honest current state — see `ADR.MD`
ADR-004.

**Explicitly absent** — must never be added without an ADR:
- `http:*`
- `shell:*`
- `process:*`
- `updater:*`
- `opener:*`
- `fs:*` beyond `appdata`

---

## 5. Determinism

```ts
// packages/core/seed.ts
export async function dailySeed(
  salt: Uint8Array,
  dateISO: string,
  pillar: Pillar
) {
  const data = new TextEncoder().encode(
    `${toHex(salt)}|${dateISO}|${pillar}`
  );
  const digest = new Uint8Array(
    await crypto.subtle.digest('SHA-256', data)
  );
  return mulberry32(readUint32LE(digest, 0));
}

// mulberry32 — tiny, deterministic, well-known PRNG
export function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

- `salt` = 16 random bytes, generated once at onboarding, stored in `meta`.
- Same `(salt, date, pillarRotation)` → same action. Unit-tested in CI.
- Salt is included in every export.

---

## 6. Dexie schema (v1)

```ts
// packages/storage/schema.ts
export class DB extends Dexie {
  meta!: Table<Meta, string>;
  profile!: Table<Profile, string>;
  actions!: Table<Action, string>;
  plan!: Table<PlanEntry, string>;
  assessments!: Table<Assessment, string>;
  achievements!: Table<Achievement, string>;
  settings!: Table<Setting, string>;

  constructor() {
    super('dailyforge');
    this.version(1).stores({
      meta: 'key',
      profile: 'id',
      actions: 'id, pillar, difficulty, [pillar+difficulty]',
      plan: 'id, date, actionId, status, [date+status]',
      assessments: 'id, type, takenAt',
      achievements: 'id, slug, unlockedAt',
      settings: 'key',
    });
  }
}
```

Rules:
- No foreign keys (Dexie doesn't support them). Referential integrity is
  enforced in the repository layer.
- Schema changes are **additive only**.
- `meta.schema_version` gates migrations.

---

## 7. Export / import

### Export
1. Dexie export → JSON blob (`dexie-export-import`).
2. `Argon2id(passphrase, salt)` → 32-byte key.
3. `AES-256-GCM(json, key, nonce)` → ciphertext + tag.
4. File = JSON envelope: `{ v, kdf: 'argon2id', salt, nonce, ciphertext, tag }`.

### Import
1. Size cap **50 MB**.
2. Parse + Zod-validate envelope.
3. Derive key, decrypt, verify GCM tag.
4. Zod-validate payload schema.
5. **Replace all** inside a transaction (clear tables → insert payload).
6. Run migrations if `schema_version < current`.
7. On any error: abort, roll back, preserve current DB.

### Crypto parameters

| Parameter | Value |
|-----------|-------|
| KDF | Argon2id |
| Memory | 64 MiB |
| Iterations | 3 |
| Parallelism | 4 |
| Salt | 16 bytes, random per export |
| Cipher | AES-256-GCM |
| Nonce | 12 bytes, random per export |
| Auth tag | 16 bytes |

---

## 8. Notifications matrix

| Platform | App open | App closed |
|----------|----------|------------|
| PWA (browser) | ✅ | ❌ |
| Tauri (desktop) | ✅ | ✅ (OS) |
| Capacitor (Android) | ✅ | ✅ (local) |
| Capacitor (iOS) | ✅ | ✅ (local) |

In-app copy must reflect this honestly. **Do not** promise PWA closed-app
reminders.

---

## 9. Bundle budgets (CI-enforced)

- **PWA:** `apps/web/dist/**` gzipped **< 30 MB**.
- **Tauri installer:** **< 60 MB**.
- **JS first-load gz:** **< 350 KB**.
- **LCP on cold start:** **< 2 s** (Playwright trace on mid-range profile).

---

## 10. Performance rules

- Route-level code splitting (SvelteKit default).
- `import()` for heavy assessment modules (dual n-back is the heaviest).
- No global state library; Svelte stores only.
- Images: SVG where possible; PNG/WebP pre-optimized, no runtime resize.
- Audio: Howler with sprites; lazy-init on first user gesture.
- No Lottie by default (bundle weight). Optional mascot pack behind a feature
  flag.

---

## 11. Accessibility (WCAG 2.2 AA)

- Every animation has a reduced-motion equivalent.
- Focus visible on all interactive elements.
- Screen-reader labels on all controls (`aria-label`, `role` where needed).
- Color contrast ≥ 4.5:1 (body), ≥ 3:1 (large).
- Keyboard-navigable everything.
- No time-limited interactions except measurement drills (with pause).
- Verified in CI with `@axe-core/playwright`.

---

## 12. Testing matrix

### Unit (Vitest)
- PRNG determinism.
- Action selection.
- Scoring.
- Schema validation.
- Crypto round-trip + tamper cases (bad tag, bad passphrase, bad salt, oversized
  file, invalid schema).

### Integration (Vitest + fake-indexeddb)
- Repositories.
- Migrations.
- Export → wipe → import round-trip.

### E2E (Playwright — `e2e/`)
- `offline.spec.ts`: first action → export → wipe → **offline** reload → import
  → identical state, with no runtime network requests (one documented
  `/_app/version.json` exception, `ADR.MD` ADR-001).
- `a11y.spec.ts`: `@axe-core/playwright` on every screen (onboarding, Today,
  Tasks, Dashboard, Assessments, Achievements, Skill tree, Settings) → 0 violations.
- `tasks.spec.ts`: the task library lists the whole catalog, flags today's task,
  filters by pillar, and completing today's task moves the dashboard.
- `bundle.spec.ts`: PWA < 30 MB gz, JS first load < 350 KB gz.

---

## 13. CI pipeline (`.github/workflows/ci.yml`)

Job `verify`:

1. `pnpm install --frozen-lockfile`
2. `pnpm lint` (ESLint)
3. `pnpm check` (`svelte-check`)
4. `pnpm test` (Vitest)
5. `pnpm build` (static PWA)
6. `pnpm check:bundle` (30 MB total, 350 KB JS first load)
7. `pnpm check:spdx` (SPDX header on every source file; see `ADR.MD` ADR-005)
8. `grep` for `fetch(`, `XMLHttpRequest`, `sendBeacon`, `innerHTML`,
   `{@html}`, `eval(`, `new Function` → must be empty
9. Tauri capabilities must not contain `http:`, `shell:`, `process:`,
   `updater:` or `opener:`
10. `pnpm audit --audit-level=high`

Job `e2e`: `pnpm test:e2e` (builds, then Playwright with Chromium) covering
offline behaviour, `@axe-core/playwright` on Today + Settings, and the bundle
budgets. Job `desktop`: `cargo check --locked` for the Tauri shell.

Any failing step blocks merge.

---

## 14. Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Subject-line tags: `[LICENSING]`, `[TRADEMARK]`, `[SECURITY]`, `[BUG]`, `[CLA]`.