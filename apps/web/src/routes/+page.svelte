<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { DOMAIN_INFO, FORMAT_LABEL, PILLAR_INFO_BY_ID } from '@dailyforge/content'
  import { completeAndSync } from '#lib/appData'
  import { celebrateCompletion } from '#lib/feedback'
  import { loadToday, type SelfRating, type TodayView } from '#lib/today'
  import PuzzleRunner from '#lib/components/PuzzleRunner.svelte'
  import TaskChecklist from '#lib/components/TaskChecklist.svelte'
  import TaskTimer from '#lib/components/TaskTimer.svelte'

  const RATINGS: ReadonlyArray<{ value: SelfRating; label: string }> = [
    { value: 1, label: 'Far too hard' },
    { value: 2, label: 'Too hard' },
    { value: 3, label: 'Just right' },
    { value: 4, label: 'Too easy' },
    { value: 5, label: 'Far too easy' },
  ]

  let view = $state<TodayView | null>(null)
  let loading = $state(true)
  let saving = $state(false)
  let errorMessage = $state<string | null>(null)
  let rating = $state<SelfRating | null>(null)
  let unlockedTitles = $state<string[]>([])
  let taskDone = $state(false)

  const action = $derived(view?.action ?? null)
  const pillarInfo = $derived(view ? PILLAR_INFO_BY_ID.get(view.pillar) : undefined)
  const domainInfo = $derived(action ? DOMAIN_INFO[action.domain] : undefined)
  const showRating = $derived(view !== null && !view.completed)
  const completedMessage = $derived(
    view?.selfRating
      ? `Forged for today — you rated it “${RATINGS[view.selfRating - 1]?.label}”.`
      : 'Forged for today.',
  )

  onMount(() => {
    void (async () => {
      try {
        view = await loadToday()
        rating = view.selfRating ?? null
      } catch (error) {
        errorMessage = 'Could not open the local database. Reload the app to try again.'
        console.error('Failed to load today:', error)
      } finally {
        loading = false
      }
    })()
  })

  function markTaskDone() {
    taskDone = true
  }

  async function onComplete() {
    if (!view || rating === null) return
    saving = true
    try {
      unlockedTitles = await completeAndSync(view, rating)
      view = { ...view, completed: true, selfRating: rating }
      void celebrateCompletion(view.pillar)
    } catch (error) {
      errorMessage = 'Could not save your progress. Your data is unchanged.'
      console.error('Failed to complete action:', error)
    } finally {
      saving = false
    }
  }
</script>

<svelte:head>
  <title>Today — DailyForge</title>
  <meta
    name="description"
    content="One tiny, science-backed action per day. Offline only, no accounts."
  />
</svelte:head>

<header class="hero">
  <p class="eyebrow">DailyForge</p>
  <h1>Today's action</h1>
  {#if view}
    <p class="meta">
      <span class="pillar">{pillarInfo?.name ?? view.pillar}</span>
      {#if domainInfo}<span class="domain">{domainInfo.label}</span>{/if}
      <span aria-hidden="true">·</span>
      <time datetime={view.dateISO}>{view.dateISO}</time>
    </p>
  {/if}
</header>

{#if loading}
  <p class="status" role="status">Loading your action…</p>
{:else if errorMessage}
  <p class="status error" role="alert">{errorMessage}</p>
{:else if view && action}
  <!-- What this category actually means. -->
  {#if pillarInfo}
    <section class="explainer" aria-labelledby="pillar-heading">
      <h2 id="pillar-heading">What is {pillarInfo.name.toLowerCase()}?</h2>
      <p class="tagline">{pillarInfo.tagline}</p>
      <p>{pillarInfo.description}</p>
      <p class="examples-label">Examples in this pillar:</p>
      <ul class="examples">
        {#each pillarInfo.examples as example (example)}
          <li>{example}</li>
        {/each}
      </ul>
    </section>
  {/if}

  <article class="card" class:done={view.completed}>
    <div class="badges">
      <span class="duration">{Math.round(action.durationSec / 60)} min</span>
      {#if domainInfo}<span class="domain">{domainInfo.label}</span>{/if}
      <span class="format">{FORMAT_LABEL[action.format]}</span>
    </div>

    <h2>{action.title}</h2>
    <p class="instructions">{action.instructions}</p>

    <h3 class="steps-heading">What to do</h3>
    <ol class="steps">
      {#each action.steps as step (step)}
        <li>{step}</li>
      {/each}
    </ol>

    {#if action.seatedVariant}
      <p class="seated"><strong>Seated option:</strong> {action.seatedVariant}</p>
    {/if}

    <details class="why">
      <summary>Why it works</summary>
      <p>{action.whyItWorks}</p>
      <p class="citation">{action.citation}</p>
    </details>
  </article>

  {#if !view.completed}
    <div class="runner">
      {#key action.id}
        {#if action.puzzle}
          <PuzzleRunner
            puzzle={action.puzzle}
            difficulty={action.difficulty}
            ondone={markTaskDone}
          />
        {:else if action.format === 'timer'}
          <TaskTimer
            seconds={action.durationSec}
            ondone={markTaskDone}
            hint="Start the timer and work through the steps above."
          />
        {:else}
          <TaskChecklist steps={action.steps} ondone={markTaskDone} />
        {/if}
      {/key}
    </div>
  {/if}

  {#if view.completed}
    <p class="status success" role="status">{completedMessage}</p>
    {#if unlockedTitles.length > 0}
      <p class="unlocked" aria-live="polite">
        Achievement unlocked: {unlockedTitles.join(', ')}.
        <a href="/achievements">See all achievements</a>
      </p>
    {/if}
    <p class="next">
      <a href="/dashboard">See your momentum</a> ·
      <a href="/tasks">Browse the task library</a>
    </p>
  {:else}
    <fieldset class="rating" disabled={saving}>
      <legend>How did that feel?</legend>
      <div class="rating-row">
        {#each RATINGS as option (option.value)}
          <button
            type="button"
            class="rating-button"
            aria-pressed={rating === option.value}
            aria-label={`${option.value} — ${option.label}`}
            onclick={() => (rating = option.value)}
          >
            <span class="rating-value">{option.value}</span>
            <span class="rating-label">{option.label}</span>
          </button>
        {/each}
      </div>
    </fieldset>

    <button
      class="complete"
      type="button"
      onclick={onComplete}
      disabled={saving || rating === null}
    >
      {saving ? 'Saving…' : 'Mark complete'}
    </button>
    {#if rating === null}
      <p class="hint">Pick a rating to unlock “Mark complete”.</p>
    {:else if taskDone}
      <p class="hint">Task logged in the app — finish by marking the day complete.</p>
    {:else}
      <p class="hint">
        The runner is optional: if you did this away from the screen, just mark it complete.
      </p>
    {/if}
  {/if}
{:else}
  <p class="status error" role="alert">No action is available for today.</p>
{/if}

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

  .meta {
    margin: 0;
    color: var(--color-muted);
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
    align-items: center;
  }

  .pillar,
  .domain,
  .format {
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    border: 1px solid var(--color-border);
    font-size: 0.8rem;
  }

  .pillar {
    color: var(--color-accent-soft);
  }

  .domain {
    color: var(--color-success);
  }

  .format {
    color: var(--color-muted);
  }

  .explainer {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-left: 3px solid var(--color-accent-alt);
    border-radius: var(--radius-md);
    padding: var(--space-md) var(--space-lg);
    margin-bottom: var(--space-md);
  }

  .explainer h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1.05rem;
  }

  .explainer p {
    margin: 0 0 var(--space-sm);
    color: var(--color-text);
    font-size: 0.95rem;
  }

  .explainer .tagline {
    color: var(--color-accent-soft);
  }

  .examples-label {
    color: var(--color-muted);
    font-size: 0.85rem;
    margin-bottom: var(--space-xs);
  }

  .examples {
    margin: 0;
    padding-left: var(--space-lg);
    color: var(--color-muted);
    font-size: 0.88rem;
  }

  .card {
    position: relative;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
    box-shadow: 0 18px 40px rgb(0 0 0 / 35%);
  }

  .card.done {
    border-color: var(--color-success);
  }

  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
    margin-bottom: var(--space-sm);
  }

  .duration {
    font-family: var(--font-numeric);
    font-size: 0.8rem;
    color: var(--color-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  h2 {
    margin: var(--space-sm) 0;
    font-size: 1.5rem;
  }

  .instructions {
    margin: 0 0 var(--space-md);
    color: var(--color-text);
  }

  .steps-heading {
    margin: var(--space-md) 0 var(--space-sm);
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-muted);
  }

  .steps {
    margin: 0 0 var(--space-md);
    padding-left: var(--space-lg);
    display: grid;
    gap: var(--space-xs);
  }

  .seated {
    margin: 0 0 var(--space-md);
    font-size: 0.9rem;
    color: var(--color-muted);
  }

  .seated strong {
    color: var(--color-text);
  }

  .why {
    border-top: 1px solid var(--color-border);
    padding-top: var(--space-sm);
    color: var(--color-muted);
    font-size: 0.95rem;
  }

  .why summary {
    cursor: pointer;
    color: var(--color-accent-soft);
    font-weight: 600;
  }

  .citation {
    font-style: italic;
    font-size: 0.85rem;
  }

  .runner {
    margin-top: var(--space-md);
  }

  .rating {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-md);
    margin: var(--space-lg) 0 0;
  }

  .rating legend {
    padding: 0 var(--space-xs);
    color: var(--color-muted);
  }

  .rating-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .rating-button {
    flex: 1 1 5.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: var(--space-sm);
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font: inherit;
    transition: border-color 120ms ease;
  }

  .rating-button[aria-pressed='true'] {
    border-color: var(--color-accent);
    color: var(--color-accent-soft);
  }

  .rating-button:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .rating-value {
    font-family: var(--font-numeric);
    font-size: 1.1rem;
  }

  .rating-label {
    font-size: 0.75rem;
    color: var(--color-muted);
  }

  .complete {
    width: 100%;
    margin-top: var(--space-md);
    padding: 0.9rem var(--space-lg);
    background: var(--color-accent);
    color: var(--color-on-accent);
    border: none;
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    animation: forge-pulse 2.4s ease-in-out infinite;
  }

  .complete:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    animation: none;
  }

  .complete:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  .hint,
  .status {
    margin: var(--space-sm) 0 0;
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  .success {
    color: var(--color-success);
  }

  .unlocked {
    margin: var(--space-sm) 0 0;
    color: var(--color-accent-soft);
    font-size: 0.9rem;
  }

  .unlocked a,
  .next a {
    color: var(--color-accent-soft);
  }

  .next {
    margin: var(--space-sm) 0 0;
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  .error {
    color: var(--color-danger);
  }

  @keyframes forge-pulse {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgb(255 106 0 / 45%);
    }
    50% {
      box-shadow: 0 0 0 10px rgb(255 106 0 / 0%);
    }
  }

  /* Every animation has a reduced-motion equivalent (AGENTS.md §2.10). */
  @media (prefers-reduced-motion: reduce) {
    .complete {
      animation: none;
    }

    .rating-button {
      transition: none;
    }
  }
</style>
