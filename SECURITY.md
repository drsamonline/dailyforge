# DailyForge — Security

This document describes the security model of DailyForge: what is protected,
what is not, and how the protections are enforced.

---

## 1. Threat model

| Asset | Threat | Mitigation |
|-------|--------|------------|
| Local user data | Device theft / unauthorized access | OS full-disk encryption (user's responsibility, documented) |
| Export file | Theft / tampering | Argon2id + AES-256-GCM (authenticated encryption) |
| Import file | Malicious payload | 50 MB size cap, Zod schema, GCM tag verification, replace-all |
| User-authored text | XSS | Render as text only (no `{@html}`, no `innerHTML`) |
| Dependencies | Supply chain | Lockfile, `npm audit`, `cargo deny`, `reuse lint`, SBOM |
| Runtime network | Data exfiltration | CSP `connect-src 'none'` + Tauri capability allowlist |
| Updates | Malicious auto-update | Updater **disabled by default**; signed releases only if enabled |
| Salt / profile data | Loss | Salt included in every encrypted export |
| Clipboard | Sensitive data leak | Never copy sensitive data automatically; user-initiated only |

---

## 2. Hard invariants (never violate)

1. **No runtime network.** No `fetch`, `XMLHttpRequest`, `WebSocket`,
   `EventSource`, `navigator.sendBeacon` in application code. Only CI grep and
   the Playwright offline test may reference these.
2. **No `innerHTML`, no `{@html}`, no `eval`, no `new Function`,
   no `setTimeout(string)`.** All user content rendered as text.
3. **All external input validated with Zod** at the boundary — import files,
   custom actions, notes, settings.
4. **All crypto via WebCrypto** (AES-GCM) + **`hash-wasm` Argon2id** — the only
   WASM allowed. No other crypto libraries.
5. **No analytics SDKs, no crash reporters, no telemetry.**
6. **No accounts, no identifiers.** Salt is local, random, never transmitted.
7. **File size caps:**
   - Import file: **≤ 50 MB**
   - Single user note: **≤ 8 KB**
   - Custom action description: **≤ 2 KB**
8. **Secrets:** none stored. No API keys, no tokens, no credentials.

---

## 3. Cryptographic parameters

### Export / import

| Parameter | Value |
|-----------|-------|
| KDF | **Argon2id** |
| Memory | 64 MiB (`m = 65536 KiB`) |
| Iterations | 3 (`t = 3`) |
| Parallelism | 4 (`p = 4`) |
| Salt length | 16 bytes (random, per export, `crypto.getRandomValues`) |
| Cipher | **AES-256-GCM** |
| Nonce length | 12 bytes (random, fresh per export) |
| Auth tag length | 16 bytes (default) |

### Import rules

- **Fail closed** if:
  - GCM authentication tag is invalid.
  - Zod schema validation fails.
  - File size exceeds the 50 MB cap.
  - Envelope version is unknown.
- **Replace-all semantics** — import clears local tables and inserts the
  payload inside a transaction. On any error, the transaction is rolled back
  and existing local data is preserved.

### Deterministic seed

- `seed = SHA-256(salt ‖ YYYY-MM-DD ‖ pillarRotation)` → `mulberry32` PRNG.
- Salt is 16 random bytes, generated once at onboarding, stored in `meta`.
- Salt is included in every export.
- Same `(salt, date, pillarRotation)` always yields the same action.

---

## 4. Content Security Policy

Applied in **both**:

- PWA: `<meta http-equiv="Content-Security-Policy" content="...">` in the app
  shell HTML.
- Tauri: `tauri.conf.json > app > security > csp`.

Full policy:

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

Notes:

- `'unsafe-inline'` for styles is required by Svelte's scoped-style injection.
  Scripts remain strict (`script-src 'self'` only).
- `connect-src 'none'` is the load-bearing control. It blocks all runtime
  network calls at the browser/webview level, independent of code review.
- `worker-src 'self' blob:` is needed for the Argon2 WASM worker.

**Do not weaken this policy.** Any change requires an ADR and sign-off by the
Project Owner.

---

## 5. Tauri capabilities

Tauri 2 uses deny-by-default capabilities. Only the following permissions are
granted in `apps/desktop/src-tauri/capabilities/default.json`:

    {
      "identifier": "default",
      "windows": ["main"],
      "permissions": [
        "core:default",
        "dialog:allow-save",
        "dialog:allow-open",
        "fs:allow-appdata-read-recursive",
        "fs:allow-appdata-write-recursive",
        "notification:default"
      ]
    }

**Explicitly absent** and must never be added without an ADR:

- `http:*` — no HTTP client.
- `shell:*` — no shell execution.
- `process:*` — no process control.
- `updater:*` — updater disabled by default.
- `opener:*` — no opening external URLs from the app.
- `fs:*` beyond `appdata` — no filesystem access outside the app's own data
  directory.

---

## 6. Update policy

- The Tauri updater is **disabled by default**.
- If enabled in a future release:
  - Releases **must be signed** (minisign).
  - The client **must verify** the signature before applying an update.
  - The user **must opt in** explicitly; updates are not applied silently.
  - Downgrade-attack protection (version pinning) must be in place.

---

## 7. Local data protection

- Local data lives in **IndexedDB** (via Dexie), scoped to the app's origin.
- Local data is **not additionally encrypted at rest** by the app. The
  security boundary is the **OS full-disk encryption** (FileVault, BitLocker,
  LUKS, Android/iOS device encryption). Users are told this in Settings →
  About.
- **Exports are encrypted.** This is the portable, cross-device backup
  mechanism, protected by Argon2id + AES-GCM.

Why not encrypt the local DB?

- Adds complexity and key-management risk without meaningful benefit on modern
  devices.
- Users with high-threat models should rely on OS-level encryption.
- Encrypting the DB locally would require a passphrase prompt on every launch,
  hurting daily use.

This trade-off is documented in `AUDIT.md` (F-13).

---

## 8. Supply chain

- **Lockfile enforced** — `pnpm install --frozen-lockfile` in CI.
- **`npm audit`** in CI; high/critical findings fail the build.
- **`cargo deny check`** for the Rust side (Tauri).
- **`reuse lint`** for SPDX compliance on every file.
- **SBOM** (Software Bill of Materials) generated and attached to each release.
- **Dependency review** required for any new dependency.

---

## 9. Verification (how to confirm the guarantees)

### Runtime network claim

1. **CSP:** `connect-src 'none'` — enforced by the browser/webview.
2. **Tauri capabilities:** no `http:*` — enforced by the runtime.
3. **Playwright offline test:** sets `context.setOffline(true)` and fails on
   any network request.
4. **CI grep:** `grep -rE "fetch\\(|XMLHttpRequest|axios" apps/web/src packages/`
   must return empty.

All four must pass for a release.

### Export encryption claim

- Unit tests cover:
  - Round-trip encrypt → decrypt.
  - Tampered ciphertext → decryption fails.
  - Tampered auth tag → decryption fails.
  - Wrong passphrase → decryption fails.
  - Wrong salt → decryption fails.
  - Oversized file → rejected.
  - Invalid schema → rejected.

### Determinism claim

- Unit tests confirm:
  - Same `(salt, date, pillarRotation)` → same action, across runs and
    platforms.
  - Different salt → different action stream.

---

## 10. Reporting a vulnerability

**Email:** sohilmomin2000@gmail.com
**Subject line:** `[SECURITY]`

Please include:

- A description of the issue.
- Steps to reproduce.
- Affected version(s) and platform(s).
- Any proof-of-concept code or screenshots.
- Your contact information and preferred disclosure timeline.

**Do not open a public issue for security bugs.**

The Project Owner will acknowledge within 72 hours and aim to provide an initial
assessment within 7 days. Responsible disclosure is appreciated; a coordinated
disclosure timeline will be agreed upon.

---

## 11. Scope

### In scope

- The DailyForge application code (PWA, Tauri, Capacitor builds).
- The export/import format and its cryptography.
- The CSP and Tauri capability configuration.
- Dependency vulnerabilities affecting the shipped app.

### Out of scope

- OS-level compromise (malware, rootkits, keyloggers).
- Physical device access with disk encryption disabled or bypassed.
- Users who share their own exports or passphrases publicly.
- Social engineering against the user.
- Denial-of-service from local filesystem exhaustion (user's responsibility).

---

## 12. Supported versions

Only the **latest stable release** receives security fixes. There are no
long-term support (LTS) branches. Users are encouraged to update.

---

## 13. Governing law

This security policy is governed by the laws of the **Republic of India**,
without regard to its conflict-of-law provisions.

---

## 14. Contact

- **Email:** sohilmomin2000@gmail.com
- **Website:** https://drsamonline.github.io

Use the subject line `[SECURITY]` for vulnerabilities.
Use `[LICENSING]` for commercial licensing.
Use `[TRADEMARK]` for trademark matters.