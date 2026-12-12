<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import {
    ACTION_CATALOG,
    DOMAIN_INFO,
    FORMAT_LABEL,
    PILLAR_INFO_BY_ID,
    type Action,
  } from '@dailyforge/content'
  import { PILLARS, type Difficulty, type Pillar } from '@dailyforge/core'
  import { loadToday, type TodayView } from '#lib/today'
  import PuzzleRunner from '#lib/components/PuzzleRunner.svelte'

  const DIFFICULTY_LABEL: Record<Difficulty, string> = {
    easy: 'Easy',
    medium: 'Steady',
    hard: 'Hard',
  }

  let today = $state<TodayView | null>(null)
  let loading = $state(true)
  let error = $state<string | null>(null)
  let pillarFilter = $state<Pillar | 'all'>('all')
  let difficultyFilter = $state<Difficulty | 'all'>('all')
  /** Id of the puzzle opened for practice — practice is never recorded as a day. */
  let practising = $state<string | null>(null)

  const visible = $derived(
    ACTION_CATALOG.filter(
      (task) =>
        (pillarFilter === 'all' || task.pillar === pillarFilter) &&
        (difficultyFilter === 'all' || task.difficulty === difficultyFilter),
    ),
  )

  const grouped = $derived(
    (pillarFilter === 'all' ? [...PILLARS] : [pillarFilter]).map((pillar) => ({
      pillar,
      info: PILLAR_INFO_BY_ID.get(pillar),
      tasks: visible.filter((task) => task.pillar === pillar),
    })),
  )

  onMount(() => {
    void (async () => {
      try {
        today = await loadToday()
      } catch (cause) {
        console.error('could not load today:', cause)
        error = 'Could not read the local database.'
      } finally {
        loading = false
      }
    })()
  })

  function isTodayTask(task: Action): boolean {
    return today?.action?.id === task.id
  }
</script>

<svelte:head>
  <title>Tasks — DailyForge</title>
  <meta
    name="description"
    content="Every DailyForge task — physical, mental and mindfulness — with the exact steps."
  />
</svelte:head>

<header class="hero">
  <p class="eyebrow">Task library</p>
  <h1>Tasks</h1>
  <p class="lede">
    {ACTION_CATALOG.length} concrete tasks across five pillars, three difficulty levels and three
    kinds of work: physical, mental and mindfulness. Each one lists exactly what to do.
  </p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{/if}

{#if today?.action}
  <section class="today" aria-labelledby="today-heading">
    <h2 id="today-heading">Today's task</h2>
    <p class="today-line">
      <span class="pillar">{PILLAR_INFO_BY_ID.get(today.pillar)?.name ?? today.pillar}</span>
      <strong>{today.action.title}</strong>
      <span class="muted"
        >{Math.round(today.action.durationSec / 60)} min ·
        {DIFFICULTY_LABEL[today.action.difficulty]} · {DOMAIN_INFO[today.action.domain].label}</span
      >
      {#if today.completed}<span class="done">Completed</span>{/if}
    </p>
    <p class="today-steps">
      {today.action.steps[0]}
    </p>
    <a class="link" href="/">Open today's task</a>
  </section>
{/if}

<div class="filters">
  <div class="filter-group" role="group" aria-label="Filter tasks by pillar">
    <button type="button" class="filter" aria-pressed={pillarFilter === 'all'} onclick={() => (pillarFilter = 'all')}>
      All pillars
    </button>
    {#each PILLARS as pillar (pillar)}
      <button
        type="button"
        class="filter"
        aria-pressed={pillarFilter === pillar}
        onclick={() => (pillarFilter = pillar)}
      >
        {pillar}
      </button>
    {/each}
  </div>
  <div class="filter-group" role="group" aria-label="Filter tasks by difficulty">
    <button
      type="button"
      class="filter"
      aria-pressed={difficultyFilter === 'all'}
      onclick={() => (difficultyFilter = 'all')}
    >
      Any level
    </button>
    {#each ['easy', 'medium', 'hard'] as const as difficulty (difficulty)}
      <button
        type="button"
        class="filter"
        aria-pressed={difficultyFilter === difficulty}
        onclick={() => (difficultyFilter = difficulty)}
      >
        {DIFFICULTY_LABEL[difficulty]}
      </button>
    {/each}
  </div>
</div>

{#if loading}
  <p class="status" role="status">Loading tasks…</p>
{:else}
  {#each grouped as group (group.pillar)}
    {#if group.tasks.length > 0}
      <section class="group" aria-labelledby={`pillar-${group.pillar}`}>
        <h2 id={`pillar-${group.pillar}`} class="group-title">
          {group.info?.name ?? group.pillar}
          <span class="count">{group.tasks.length}</span>
        </h2>
        {#if group.info}
          <p class="group-blurb">{group.info.tagline} {group.info.description}</p>
        {/if}
        <ul class="tasks">
          {#each group.tasks as task (task.id)}
            <li class="task" class:is-today={isTodayTask(task)}>
              <div class="task-head">
                <h3>{task.title}</h3>
                {#if isTodayTask(task)}<span class="badge">Today</span>{/if}
              </div>
              <p class="chips">
                <span class="chip domain">{DOMAIN_INFO[task.domain].label}</span>
                <span class="chip">{DIFFICULTY_LABEL[task.difficulty]}</span>
                <span class="chip">{Math.round(task.durationSec / 60)} min</span>
                <span class="chip">{FORMAT_LABEL[task.format]}</span>
              </p>
              <p class="task-body">{task.instructions}</p>
              <ol class="steps">
                {#each task.steps as step (step)}
                  <li>{step}</li>
                {/each}
              </ol>
              {#if task.format === 'puzzle' && task.puzzle}
                <button
                  type="button"
                  class="practice"
                  aria-expanded={practising === task.id}
                  onclick={() => (practising = practising === task.id ? null : task.id)}
                >
                  {practising === task.id ? 'Close practice' : 'Practise now'}
                </button>
                {#if practising === task.id}
                  <div class="practice-runner">
                    <PuzzleRunner puzzle={task.puzzle} difficulty={task.difficulty} />
                    <p class="practice-note">
                      Practice only — today's task is the one that counts on the Today screen.
                    </p>
                  </div>
                {/if}
              {/if}

              <details>
                <summary>Why it works</summary>
                <p>{task.whyItWorks}</p>
                <p class="citation">{task.citation}</p>
                {#if task.seatedVariant}
                  <p><strong>Seated option:</strong> {task.seatedVariant}</p>
                {/if}
              </details>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/each}

  {#if visible.length === 0}
    <p class="status">No tasks match those filters.</p>
  {/if}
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

  .lede {
    margin: 0;
    color: var(--color-muted);
    max-width: 56ch;
  }

  .today {
    background: var(--color-surface);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-lg);
    padding: var(--space-md) var(--space-lg);
    margin-bottom: var(--space-lg);
  }

  .today h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1rem;
    color: var(--color-accent-soft);
  }

  .today-line {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
    align-items: center;
    margin: 0 0 var(--space-xs);
  }

  .today-steps {
    margin: 0 0 var(--space-xs);
    color: var(--color-text);
    font-size: 0.9rem;
  }

  .pillar {
    padding: 0.1rem 0.55rem;
    border-radius: 999px;
    border: 1px solid var(--color-border);
    color: var(--color-accent-soft);
    font-size: 0.78rem;
  }

  .muted {
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  .done {
    color: var(--color-success);
    font-size: 0.85rem;
  }

  .link {
    color: var(--color-accent);
    font-weight: 700;
  }

  .filters {
    display: grid;
    gap: var(--space-sm);
    margin-bottom: var(--space-lg);
  }

  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .filter {
    text-transform: capitalize;
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-muted);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .filter[aria-pressed='true'] {
    border-color: var(--color-accent);
    color: var(--color-accent-soft);
  }

  .filter:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .group {
    margin-bottom: var(--space-xl);
  }

  .group-title {
    font-size: 1.15rem;
    margin: 0 0 var(--space-xs);
  }

  .count {
    color: var(--color-muted);
    font-weight: 400;
    font-family: var(--font-numeric);
    font-size: 0.85rem;
  }

  .group-blurb {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.9rem;
    max-width: 60ch;
  }

  .tasks {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-sm);
  }

  .task {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-md);
  }

  .task.is-today {
    border-color: var(--color-accent);
  }

  .task-head {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }

  .task h3 {
    margin: 0;
    font-size: 1rem;
  }

  .badge {
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    background: var(--color-accent);
    color: var(--color-on-accent);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-xs);
    margin: var(--space-xs) 0 var(--space-sm);
  }

  .chip {
    padding: 0.05rem 0.5rem;
    border-radius: 999px;
    border: 1px solid var(--color-border);
    color: var(--color-muted);
    font-size: 0.75rem;
  }

  .chip.domain {
    color: var(--color-success);
  }

  .task-body {
    margin: 0 0 var(--space-sm);
    font-size: 0.95rem;
  }

  .steps {
    margin: 0 0 var(--space-sm);
    padding-left: var(--space-lg);
    color: var(--color-text);
    font-size: 0.9rem;
    display: grid;
    gap: 0.15rem;
  }

  details {
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  summary {
    cursor: pointer;
    color: var(--color-accent-soft);
    font-weight: 600;
  }

  .citation {
    font-style: italic;
    font-size: 0.82rem;
  }

  .practice {
    margin-bottom: var(--space-sm);
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    border: 1px solid var(--color-accent);
    background: transparent;
    color: var(--color-accent-soft);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
  }

  .practice:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .practice-runner {
    margin: var(--space-sm) 0 var(--space-md);
  }

  .practice-note {
    margin: var(--space-xs) 0 0;
    color: var(--color-muted);
    font-size: 0.8rem;
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-muted);
  }
</style>
