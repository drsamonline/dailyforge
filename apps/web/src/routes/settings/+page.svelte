<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { createBackup, restoreBackup, SettingRepo, wipeDatabase } from '@dailyforge/storage'
  import type { ThemeName } from '@dailyforge/ui'
  import { HAPTICS_KEY, readFeedbackSettings, SOUND_KEY } from '#lib/feedback'
  import {
    DEFAULT_REMINDER_TIME,
    isValidReminderTime,
    notificationsSupported,
    readReminderSettings,
    requestNotificationPermission,
    saveReminderSettings,
  } from '#lib/reminders'
  import { applyTheme, currentTheme } from '#lib/theme'

  const THEME_OPTIONS: ReadonlyArray<{ value: ThemeName; label: string; swatch: string }> = [
    { value: 'dark', label: 'Dark forge', swatch: '#0E0F12' },
    { value: 'light', label: 'Light', swatch: '#F7F5F0' },
    { value: 'high-contrast', label: 'High contrast', swatch: '#000000' },
  ]
  import {
    TOO_LARGE_MESSAGE,
    backupFilename,
    describeBackupError,
    downloadText,
    isBackupTooLarge,
  } from '#lib/backup'
  import { isoDate } from '#lib/today'

  const MIN_PASSPHRASE = 8

  let passphrase = $state('')
  let passphraseConfirm = $state('')
  let restorePassphrase = $state('')
  let backupFile = $state<File | null>(null)
  let busy = $state<'export' | 'restore' | 'wipe' | null>(null)
  let status = $state<{ kind: 'ok' | 'error'; message: string } | null>(null)
  let wipeArmed = $state(false)
  let soundOn = $state(true)
  let hapticsOn = $state(true)
  let themeChoice = $state<ThemeName>('dark')
  let reminderEnabled = $state(false)
  let reminderTime = $state(DEFAULT_REMINDER_TIME)
  let reminderSupported = $state(true)

  const passphraseTooShort = $derived(passphrase.length > 0 && passphrase.length < MIN_PASSPHRASE)
  const passphraseMismatch = $derived(
    passphraseConfirm.length > 0 && passphrase !== passphraseConfirm,
  )
  const canExport = $derived(
    passphrase.length >= MIN_PASSPHRASE && passphrase === passphraseConfirm && busy === null,
  )
  const canRestore = $derived(
    restorePassphrase.length > 0 && backupFile !== null && busy === null,
  )

  async function onExport() {
    if (!canExport) return
    busy = 'export'
    status = null
    try {
      const envelope = await createBackup(passphrase)
      downloadText(envelope, backupFilename(isoDate()))
      status = {
        kind: 'ok',
        message:
          'Encrypted backup downloaded. Keep the passphrase safe — without it the file cannot be opened.',
      }
    } catch (error) {
      status = { kind: 'error', message: describeBackupError(error) }
    } finally {
      busy = null
    }
  }

  async function onRestore() {
    if (!canRestore || !backupFile) return
    busy = 'restore'
    status = null
    try {
      const text = await backupFile.text()
      const payload = await restoreBackup(text, restorePassphrase)
      status = {
        kind: 'ok',
        message: `Backup restored: ${payload.tables.plan.length} day(s) of progress. Open Today to see it.`,
      }
    } catch (error) {
      status = { kind: 'error', message: describeBackupError(error) }
    } finally {
      busy = null
    }
  }

  async function onWipe() {
    if (!wipeArmed) {
      wipeArmed = true
      status = { kind: 'error', message: 'Press “Confirm delete” to erase everything. This cannot be undone.' }
      return
    }
    busy = 'wipe'
    status = null
    try {
      await wipeDatabase()
      status = { kind: 'ok', message: 'All local data deleted. Export a backup next time first!' }
      wipeArmed = false
    } catch (error) {
      console.error('wipe failed:', error)
      status = { kind: 'error', message: 'Could not delete the local data.' }
    } finally {
      busy = null
    }
  }

  onMount(() => {
    void (async () => {
      try {
        const { sound, haptics } = await readFeedbackSettings()
        soundOn = sound
        hapticsOn = haptics
      } catch (error) {
        console.error('could not read feedback preferences:', error)
      }
    })()
  })

  onMount(() => {
    void (async () => {
      try {
        themeChoice = await currentTheme()
      } catch (error) {
        console.error('could not read the theme:', error)
      }
    })()
  })

  onMount(() => {
    reminderSupported = notificationsSupported()
    void (async () => {
      try {
        const reminder = await readReminderSettings()
        reminderEnabled = reminder.enabled
        reminderTime = reminder.time
      } catch (error) {
        console.error('could not read the reminder settings:', error)
      }
    })()
  })

  async function toggleReminders(enabled: boolean): Promise<void> {
    reminderEnabled = enabled
    if (enabled) {
      const permission = await requestNotificationPermission()
      if (permission !== 'granted') {
        reminderEnabled = false
        await saveReminderSettings(false, reminderTime).catch(() => undefined)
        status = {
          kind: 'error',
          message:
            'Notifications are blocked. Allow them in your browser settings, then try again.',
        }
        return
      }
    }
    try {
      await saveReminderSettings(enabled, reminderTime)
      status = {
        kind: 'ok',
        message: enabled
          ? `Reminders on for ${reminderTime}, while DailyForge is open.`
          : 'Reminders off.',
      }
    } catch (error) {
      console.error('could not save the reminder settings:', error)
      status = { kind: 'error', message: 'Could not save the reminder.' }
    }
  }

  async function saveReminderTime(): Promise<void> {
    if (!isValidReminderTime(reminderTime)) return
    try {
      await saveReminderSettings(reminderEnabled, reminderTime)
      if (reminderEnabled) {
        status = { kind: 'ok', message: `Reminders on for ${reminderTime}, while DailyForge is open.` }
      }
    } catch (error) {
      console.error('could not save the reminder time:', error)
      status = { kind: 'error', message: 'Could not save the reminder time.' }
    }
  }

  async function chooseTheme(theme: ThemeName): Promise<void> {
    themeChoice = theme
    try {
      await applyTheme(theme)
    } catch (error) {
      console.error('could not save the theme:', error)
      status = { kind: 'error', message: 'Could not save the theme.' }
    }
  }

  async function saveFeedback(key: string, enabled: boolean): Promise<void> {
    try {
      await new SettingRepo().set(key, enabled ? 'on' : 'off')
    } catch (error) {
      console.error('could not save feedback preference:', error)
      status = { kind: 'error', message: 'Could not save that preference.' }
    }
  }

  function onFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    const file = input.files?.[0] ?? null
    status = null

    // Reject an oversized file without reading a single byte of it.
    if (file && isBackupTooLarge(file)) {
      backupFile = null
      input.value = ''
      status = { kind: 'error', message: TOO_LARGE_MESSAGE }
      return
    }

    backupFile = file
  }
</script>

<svelte:head>
  <title>Settings — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">DailyForge</p>
  <h1>Settings</h1>
  <p class="lede">
    Your data lives only in this browser. Backups are one encrypted file that only your
    passphrase can open.
  </p>
</header>

{#if status}
  <p class="status" class:error={status.kind === 'error'} role={status.kind === 'error' ? 'alert' : 'status'}>
    {status.message}
  </p>
{/if}

<section class="panel" aria-labelledby="export-heading">
  <h2 id="export-heading">Export a backup</h2>
  <p class="hint">
    Argon2id + AES-256-GCM. There is no recovery: if you lose the passphrase, the file stays
    locked forever.
  </p>

  <label for="export-passphrase">Passphrase</label>
  <input
    id="export-passphrase"
    type="password"
    autocomplete="new-password"
    bind:value={passphrase}
    aria-describedby="export-passphrase-help"
  />
  <label for="export-confirm">Repeat passphrase</label>
  <input
    id="export-confirm"
    type="password"
    autocomplete="new-password"
    bind:value={passphraseConfirm}
    aria-describedby="export-passphrase-help"
  />
  <p id="export-passphrase-help" class="hint">
    At least {MIN_PASSPHRASE} characters.{#if passphraseTooShort} That passphrase is too short.{/if}
    {#if passphraseMismatch} The two passphrases do not match.{/if}
  </p>

  <button type="button" onclick={onExport} disabled={!canExport} class="primary">
    {busy === 'export' ? 'Encrypting…' : 'Export backup'}
  </button>
</section>

<section class="panel" aria-labelledby="restore-heading">
  <h2 id="restore-heading">Restore a backup</h2>
  <p class="hint">Restoring replaces everything currently stored on this device.</p>

  <label for="restore-file">Backup file</label>
  <input id="restore-file" type="file" accept=".dfbackup,application/octet-stream" onchange={onFileChange} />

  <label for="restore-passphrase">Passphrase</label>
  <input
    id="restore-passphrase"
    type="password"
    autocomplete="current-password"
    bind:value={restorePassphrase}
  />

  <button type="button" onclick={onRestore} disabled={!canRestore} class="primary">
    {busy === 'restore' ? 'Decrypting…' : 'Restore backup'}
  </button>
</section>

<section class="panel" aria-labelledby="appearance-heading">
  <h2 id="appearance-heading">Appearance</h2>
  <p class="hint">Themes apply instantly and travel with your encrypted backup.</p>
  <div class="theme-options" role="group" aria-label="Theme">
    {#each THEME_OPTIONS as option (option.value)}
      <button
        type="button"
        class="theme-option"
        aria-pressed={themeChoice === option.value}
        onclick={() => void chooseTheme(option.value)}
      >
        <span class="swatch" aria-hidden="true" style:background={option.swatch}></span>
        {option.label}
      </button>
    {/each}
  </div>
</section>

<section class="panel" aria-labelledby="feel-heading">
  <h2 id="feel-heading">Sound and touch</h2>
  <p class="hint">
    Both are generated on this device — no audio files are downloaded and nothing is sent anywhere.
  </p>
  <label class="toggle">
    <input
      type="checkbox"
      bind:checked={soundOn}
      onchange={() => void saveFeedback(SOUND_KEY, soundOn)}
    />
    Completion sound (anvil clang)
  </label>
  <label class="toggle">
    <input
      type="checkbox"
      bind:checked={hapticsOn}
      onchange={() => void saveFeedback(HAPTICS_KEY, hapticsOn)}
    />
    Haptic feedback (supported devices)
  </label>
</section>

<section class="panel" aria-labelledby="reminder-heading">
  <h2 id="reminder-heading">Daily reminder</h2>
  <p class="hint">
    A local notification at the time you choose. It fires only while DailyForge is open;
    closed-app reminders need the desktop or mobile build.
  </p>
  {#if !reminderSupported}
    <p class="hint">This browser does not support notifications.</p>
  {:else}
    <label class="toggle">
      <input
        type="checkbox"
        bind:checked={reminderEnabled}
        onchange={() => void toggleReminders(reminderEnabled)}
      />
      Remind me once a day
    </label>
    <label for="reminder-time">Reminder time</label>
    <input
      id="reminder-time"
      type="time"
      bind:value={reminderTime}
      onchange={() => void saveReminderTime()}
      disabled={!reminderEnabled}
    />
    <p class="hint">Times use this device’s clock. Nothing is scheduled outside the app.</p>
  {/if}
</section>

<section class="panel danger" aria-labelledby="wipe-heading">
  <h2 id="wipe-heading">Delete all local data</h2>
  <p class="hint">Removes every action, rating and assessment from this browser. It cannot be undone.</p>
  <button type="button" onclick={onWipe} disabled={busy === 'wipe'} class="destructive">
    {wipeArmed ? 'Confirm delete' : 'Delete all local data'}
  </button>
</section>

<section class="panel" aria-labelledby="about-heading">
  <h2 id="about-heading">About</h2>
  <ul class="facts">
    <li>No accounts, no cloud, no telemetry — nothing leaves this device.</li>
    <li>Runtime network is blocked by the app's Content-Security-Policy (<code>connect-src 'none'</code>).</li>
    <li>Code is source-available under PolyForm Noncommercial 1.0.0.</li>
    <li>DailyForge is a self-improvement tool, not medical advice.</li>
  </ul>
</section>

<style>
  .hero {
    margin-bottom: var(--space-lg);
  }

  .eyebrow {
    margin: 0;
    font-size: 0.75rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-accent-alt);
  }

  h1 {
    margin: var(--space-xs) 0;
    font-size: 2rem;
  }

  .lede {
    margin: 0;
    color: var(--color-muted);
    max-width: 46ch;
  }

  .status {
    margin: 0 0 var(--space-lg);
    padding: var(--space-md);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-success);
    color: var(--color-success);
    background: var(--color-surface);
  }

  .status.error {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }

  .panel {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
    margin-bottom: var(--space-lg);
  }

  .panel.danger {
    border-color: var(--color-danger);
  }

  h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1.15rem;
  }

  .hint {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  label {
    display: block;
    margin-bottom: var(--space-xs);
    font-size: 0.85rem;
    color: var(--color-text);
  }

  input {
    width: 100%;
    padding: 0.65rem var(--space-sm);
    margin-bottom: var(--space-md);
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font: inherit;
  }

  input:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  button {
    padding: 0.7rem var(--space-lg);
    border: none;
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .primary {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }

  .destructive {
    background: var(--color-danger);
    color: var(--color-on-danger);
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  button:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  .theme-options {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .theme-option {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
    padding: 0.55rem 0.9rem;
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .theme-option[aria-pressed='true'] {
    border-color: var(--color-accent);
    color: var(--color-accent-soft);
  }

  .swatch {
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    border: 1px solid var(--color-border-strong);
  }

  .toggle {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    margin: 0 0 var(--space-sm);
    font-size: 0.95rem;
    cursor: pointer;
  }

  .toggle input {
    width: auto;
    margin: 0;
    accent-color: var(--color-accent);
  }

  .facts {
    margin: 0;
    padding-left: var(--space-lg);
    color: var(--color-muted);
    font-size: 0.92rem;
  }

  .facts li {
    margin-bottom: var(--space-xs);
  }

  code {
    font-family: var(--font-numeric);
    font-size: 0.85em;
    color: var(--color-accent-soft);
  }
</style>
