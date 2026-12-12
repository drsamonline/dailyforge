<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { goto } from '$app/navigation'
  import { PILLARS, type Difficulty, type Pillar } from '@dailyforge/core'
  import { ProfileRepo } from '@dailyforge/storage'

  const STEPS = ['Welcome', 'Not medical advice', 'Pick your focus', 'Starting point'] as const

  const FOCUS: ReadonlyArray<{ pillar: Pillar; label: string; blurb: string }> = [
    { pillar: 'speed', label: 'Speed', blurb: 'Reaction and quickness' },
    { pillar: 'strength', label: 'Strength', blurb: 'Micro-dose resistance' },
    { pillar: 'activity', label: 'Activity', blurb: 'Walking and mobility' },
    { pillar: 'health', label: 'Health', blurb: 'Sleep, water, recovery' },
    { pillar: 'cognition', label: 'Cognitive', blurb: 'Memory and focus' },
  ]

  const DIFFICULTIES: ReadonlyArray<{ value: Difficulty; label: string; blurb: string }> = [
    { value: 'easy', label: 'Gentle', blurb: 'Start with the shortest actions' },
    { value: 'medium', label: 'Steady', blurb: 'A mix of easy and moderate actions' },
    { value: 'hard', label: 'Hard push', blurb: 'Prefer the demanding actions' },
  ]

  let step = $state(0)
  let accepted = $state(false)
  let goals = $state<Pillar[]>([])
  let difficulty = $state<Difficulty>('medium')
  let saving = $state(false)
  let error = $state<string | null>(null)

  const canAdvance = $derived(step !== 1 || accepted)
  const isLast = $derived(step === STEPS.length - 1)

  function toggleGoal(pillar: Pillar) {
    goals = goals.includes(pillar)
      ? goals.filter((goal) => goal !== pillar)
      : [...goals, pillar]
  }

  function next() {
    if (!canAdvance) return
    if (isLast) {
      void finish()
      return
    }
    step += 1
  }

  function back() {
    if (step > 0) step -= 1
  }

  async function finish() {
    saving = true
    error = null
    try {
      // `goals` is a Svelte $state proxy — copy it, IndexedDB cannot clone a proxy.
      await new ProfileRepo().update({
        onboarded: true,
        goals: [...goals],
        difficulty,
      })
      await goto('/')
    } catch (cause) {
      console.error('onboarding failed:', cause)
      error = 'Could not save your setup. Please try again.'
      saving = false
    }
  }
</script>

<svelte:head>
  <title>Welcome — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">DailyForge</p>
  <h1>{STEPS[step]}</h1>
  <p class="progress">Step {step + 1} of {STEPS.length}</p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{/if}

<section class="panel" aria-live="polite">
  {#if step === 0}
    <p>
      One tiny, science-backed action per day across five pillars. Two to ten minutes,
      never more. Everything stays on this device.
    </p>
    <ul class="facts">
      <li>No account, no cloud, no telemetry.</li>
      <li>Works offline, including on first launch.</li>
      <li>You can export an encrypted backup at any time.</li>
    </ul>
  {:else if step === 1}
    <p>
      DailyForge is a self-improvement tool. It is <strong>not</strong> medical advice,
      diagnosis or treatment. Consult a qualified professional before starting any new
      physical or cognitive program, and stop if an action hurts.
    </p>
    <label class="check">
      <input type="checkbox" bind:checked={accepted} data-testid="accept-disclaimer" />
      <span>I understand and I am taking part by my own choice.</span>
    </label>
  {:else if step === 2}
    <p>Which areas matter most right now? Pick any that apply — you can change this later.</p>
    <div class="chips">
      {#each FOCUS as focus (focus.pillar)}
        <button
          type="button"
          class="chip"
          aria-pressed={goals.includes(focus.pillar)}
          onclick={() => toggleGoal(focus.pillar)}
        >
          <span class="chip-label">{focus.label}</span>
          <span class="chip-blurb">{focus.blurb}</span>
        </button>
      {/each}
    </div>
    <p class="hint">Selected: {goals.length === 0 ? 'all pillars' : goals.join(', ')}</p>
  {:else}
    <p>How should the daily action land at the start? You can rate each action as you go.</p>
    <div class="chips">
      {#each DIFFICULTIES as option (option.value)}
        <button
          type="button"
          class="chip"
          aria-pressed={difficulty === option.value}
          onclick={() => (difficulty = option.value)}
        >
          <span class="chip-label">{option.label}</span>
          <span class="chip-blurb">{option.blurb}</span>
        </button>
      {/each}
    </div>
    <p class="hint">
      Your first action is chosen deterministically from a local salt, the date and the
      pillar of the day — the same inputs always give the same action.
    </p>
  {/if}

  <div class="actions">
    {#if step > 0}
      <button type="button" class="ghost" onclick={back} disabled={saving}>Back</button>
    {/if}
    <button type="button" class="primary" onclick={next} disabled={!canAdvance || saving}>
      {#if isLast}
        {saving ? 'Saving…' : 'Start my first day'}
      {:else}
        Continue
      {/if}
    </button>
  </div>

  {#if step === 1 && !accepted}
    <p class="hint">Tick the box to continue.</p>
  {/if}
</section>

<p class="skip">
  Pillars: {PILLARS.length} · No account required ·
  <a href="/settings">Backup and privacy</a>
</p>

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

  .progress {
    margin: 0;
    color: var(--color-muted);
    font-family: var(--font-numeric);
    font-size: 0.85rem;
  }

  .panel {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
  }

  p {
    margin-top: 0;
  }

  .facts {
    margin: 0;
    padding-left: var(--space-lg);
    color: var(--color-muted);
  }

  .facts li {
    margin-bottom: var(--space-xs);
  }

  .check {
    display: flex;
    gap: var(--space-sm);
    align-items: flex-start;
    margin-top: var(--space-md);
    color: var(--color-text);
  }

  .check input {
    width: 1.15rem;
    height: 1.15rem;
    margin-top: 0.2rem;
    accent-color: var(--color-accent);
  }

  .chips {
    display: grid;
    gap: var(--space-sm);
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    margin: var(--space-md) 0;
  }

  .chip {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    text-align: left;
    padding: var(--space-sm) var(--space-md);
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    cursor: pointer;
    font: inherit;
  }

  .chip[aria-pressed='true'] {
    border-color: var(--color-accent);
    color: var(--color-accent-soft);
    background: var(--color-surface);
  }

  .chip:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .chip-label {
    font-weight: 700;
  }

  .chip-blurb {
    font-size: 0.82rem;
    color: var(--color-muted);
  }

  .actions {
    display: flex;
    gap: var(--space-sm);
    margin-top: var(--space-lg);
  }

  button.primary,
  button.ghost {
    padding: 0.7rem var(--space-lg);
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    border: 1px solid transparent;
  }

  button.primary {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }

  button.ghost {
    background: transparent;
    color: var(--color-text);
    border-color: var(--color-border);
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .hint {
    color: var(--color-muted);
    font-size: 0.88rem;
    margin: var(--space-sm) 0 0;
  }

  .error {
    margin: 0 0 var(--space-md);
    padding: var(--space-md);
    border: 1px solid var(--color-danger);
    border-radius: var(--radius-md);
    color: var(--color-danger);
  }

  .skip {
    margin-top: var(--space-lg);
    color: var(--color-muted);
    font-size: 0.85rem;
  }

  .skip a {
    color: var(--color-accent-soft);
  }
</style>
