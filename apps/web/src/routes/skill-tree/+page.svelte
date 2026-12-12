<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { PILLARS, type Pillar } from '@dailyforge/core'
  import { loadProgress, type AppProgress } from '#lib/appData'

  const LEVELS = [
    { name: 'Novice', at: 0 },
    { name: 'Apprentice', at: 2 },
    { name: 'Adept', at: 5 },
    { name: 'Proficient', at: 9 },
    { name: 'Forged', at: 14 },
  ] as const

  interface Branch {
    pillar: Pillar
    count: number
    level: string
    next: string | null
    remaining: number
    progress: number
  }

  let progress = $state<AppProgress | null>(null)
  let loading = $state(true)
  let error = $state<string | null>(null)

  const branches = $derived(progress ? buildBranches(progress) : [])

  function buildBranches(data: AppProgress): Branch[] {
    return PILLARS.map((pillar) => {
      const count = data.stats.pillarCounts[pillar]
      let index = 0
      for (let i = 0; i < LEVELS.length; i++) {
        const level = LEVELS[i]
        if (level && count >= level.at) index = i
      }
      const current = LEVELS[index] ?? { name: 'Novice', at: 0 }
      const next = LEVELS[index + 1] ?? null
      const progressToNext = next
        ? Math.min(1, (count - current.at) / (next.at - current.at))
        : 1
      return {
        pillar,
        count,
        level: current.name,
        next: next?.name ?? null,
        remaining: next ? next.at - count : 0,
        progress: progressToNext,
      }
    })
  }

  onMount(() => {
    void (async () => {
      try {
        progress = await loadProgress()
      } catch (cause) {
        console.error('could not load the skill tree:', cause)
        error = 'Could not read your progress.'
      } finally {
        loading = false
      }
    })()
  })
</script>

<svelte:head>
  <title>Skill tree — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">Progression</p>
  <h1>Skill tree</h1>
  <p class="lede">
    Each pillar levels up as you complete its actions. Levels follow your own history only —
    there is nothing to compare against.
  </p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{:else if loading}
  <p class="status" role="status">Loading your skill tree…</p>
{:else}
  <ul class="branches">
    {#each branches as branch (branch.pillar)}
      <li class="branch">
        <div class="branch-head">
          <h2>{branch.pillar}</h2>
          <span class="level">{branch.level}</span>
        </div>
        <div class="bar" role="img" aria-label={`${branch.level} level, ${branch.count} completed`}>
          <div class="bar-fill" style:width={`${Math.round(branch.progress * 100)}%`}></div>
        </div>
        <p class="meta">
          {branch.count} completed
          {#if branch.next}
            · {branch.remaining} more to {branch.next}
          {:else}
            · top level reached
          {/if}
        </p>
      </li>
    {/each}
  </ul>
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
    max-width: 52ch;
  }

  .branches {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-sm);
  }

  .branch {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-md);
  }

  .branch-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-sm);
  }

  h2 {
    margin: 0;
    font-size: 1rem;
    text-transform: capitalize;
  }

  .level {
    color: var(--color-accent-soft);
    font-size: 0.85rem;
    font-weight: 700;
  }

  .bar {
    height: 8px;
    border-radius: 999px;
    background: var(--color-border);
    overflow: hidden;
    margin-top: var(--space-sm);
  }

  .bar-fill {
    height: 100%;
    background: var(--color-accent);
  }

  .meta {
    margin: var(--space-xs) 0 0;
    color: var(--color-muted);
    font-size: 0.85rem;
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-muted);
  }
</style>
