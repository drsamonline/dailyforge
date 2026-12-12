<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { buildProgram, PROGRAM_DAYS, type ProgramView } from '@dailyforge/core'
  import { ProfileRepo } from '@dailyforge/storage'
  import { loadProgress } from '#lib/appData'
  import { isoDate } from '#lib/today'

  const STATUS_LABEL = {
    completed: 'Done',
    missed: 'Missed',
    today: 'Today',
    upcoming: 'Upcoming',
  } as const

  const MILESTONES = [
    { day: 7, label: 'Week one' },
    { day: 14, label: 'Fortnight' },
    { day: 30, label: 'Finish' },
  ] as const

  let program = $state<ProgramView | null>(null)
  let loading = $state(true)
  let error = $state<string | null>(null)

  onMount(() => {
    void (async () => {
      try {
        const [progress, profile] = await Promise.all([loadProgress(), new ProfileRepo().get()])
        program = buildProgram(
          isoDate(new Date(profile.createdAt)),
          isoDate(),
          progress.stats.completedDates,
        )
      } catch (cause) {
        console.error('could not load the 30-day program:', cause)
        error = 'Could not read your program.'
      } finally {
        loading = false
      }
    })()
  })

  function shortDate(iso: string): string {
    return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
  }
</script>

<svelte:head>
  <title>30-day program — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">Program</p>
  <h1>30-day forge</h1>
  <p class="lede">
    Thirty consecutive days, starting the day you set up DailyForge. Each day is one tiny
    action — missing a day is shown honestly and never erases the ones you did.
  </p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{:else if loading}
  <p class="status" role="status">Loading your program…</p>
{:else if program}
  <section class="summary" aria-label="Program progress">
    <p class="program-summary">
      {#if program.finished}
        30-day program finished · {program.completedDays} completed
      {:else}
        Day {program.currentDay} of {PROGRAM_DAYS} · {program.completedDays} completed
      {/if}
    </p>
    <ul class="milestones">
      {#each MILESTONES as milestone (milestone.day)}
        {@const reached = program.days[milestone.day - 1]?.status === 'completed'}
        <li class="milestone" class:reached>
          <span class="milestone-day">Day {milestone.day}</span>
          <span class="milestone-label">{milestone.label}</span>
          <span class="milestone-state">{reached ? 'Reached' : 'Locked'}</span>
        </li>
      {/each}
    </ul>
  </section>

  <ol class="days">
    {#each program.days as day (day.index)}
      <li
        class="day {day.status}"
        aria-label={`Day ${day.index}, ${shortDate(day.date)}: ${STATUS_LABEL[day.status]}`}
      >
        <span class="day-index">{day.index}</span>
        <span class="day-date">{shortDate(day.date)}</span>
        <span class="day-status">{STATUS_LABEL[day.status]}</span>
      </li>
    {/each}
  </ol>

  <p class="legend">
    <span class="key done">Done</span>
    <span class="key missed">Missed</span>
    <span class="key today">Today</span>
    <span class="key upcoming">Upcoming</span>
  </p>
{:else}
  <p class="status">No program yet.</p>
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

  .summary {
    margin-bottom: var(--space-lg);
  }

  .program-summary {
    margin: 0 0 var(--space-sm);
    font-family: var(--font-numeric);
    font-size: 1.05rem;
    color: var(--color-text);
  }

  .milestones {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .milestone {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: var(--space-sm) var(--space-md);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-size: 0.78rem;
    color: var(--color-muted);
  }

  .milestone.reached {
    border-color: var(--color-accent);
    color: var(--color-text);
  }

  .milestone-day {
    font-family: var(--font-numeric);
    font-weight: 700;
  }

  .milestone-state {
    color: var(--color-muted);
  }

  .days {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(5.2rem, 1fr));
    gap: var(--space-sm);
  }

  .day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: var(--space-sm);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    text-align: center;
  }

  .day-index {
    font-family: var(--font-numeric);
    font-weight: 700;
    color: var(--color-text);
  }

  .day-date {
    font-size: 0.72rem;
    color: var(--color-muted);
  }

  .day-status {
    font-size: 0.72rem;
    color: var(--color-muted);
  }

  .day.completed {
    border-color: var(--color-accent);
  }

  .day.completed .day-status {
    color: var(--color-success);
    font-weight: 700;
  }

  .day.today {
    border-color: var(--color-accent-alt);
    border-width: 2px;
  }

  .day.today .day-status {
    color: var(--color-accent-alt);
    font-weight: 700;
  }

  .day.missed {
    border-color: var(--color-danger);
  }

  .day.missed .day-status {
    color: var(--color-danger);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-md);
    margin-top: var(--space-lg);
    font-size: 0.82rem;
    color: var(--color-muted);
  }

  .key::before {
    content: '';
    display: inline-block;
    width: 0.6rem;
    height: 0.6rem;
    margin-right: 0.4rem;
    border-radius: 2px;
    border: 1px solid currentColor;
  }

  .key.done {
    color: var(--color-success);
  }

  .key.missed {
    color: var(--color-danger);
  }

  .key.today {
    color: var(--color-accent-alt);
  }

  .key.upcoming {
    color: var(--color-muted);
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-muted);
  }
</style>
