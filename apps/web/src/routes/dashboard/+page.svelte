<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import {
    ACHIEVEMENT_RULES,
    PILLARS,
    RANKS,
    shiftDate,
    type Pillar,
  } from '@dailyforge/core'
  import { loadProgress, pillarOf, type AppProgress } from '#lib/appData'
  import { downloadWeeklyRecap, type RecapData } from '#lib/recap'
  import { isoDate } from '#lib/today'

  const RING_RADIUS = 52
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
  const HEATMAP_DAYS = 28

  let progress = $state<AppProgress | null>(null)
  let loading = $state(true)
  let error = $state<string | null>(null)
  let rankUp = $state<string | null>(null)
  let recapBusy = $state(false)
  let recapStatus = $state<string | null>(null)

  const RANK_SEEN_KEY = 'dailyforge.rank.seen'

  /**
   * Announce a rank earned since the last visit. The seen rank is local to
   * this device (like every other byte of state) and updated on each load, so
   * the banner shows once rather than on every dashboard visit.
   */
  function announceRank(rankName: string): void {
    try {
      const previous = localStorage.getItem(RANK_SEEN_KEY)
      const previousIndex = previous ? RANKS.findIndex((rank) => rank.name === previous) : -1
      const currentIndex = RANKS.findIndex((rank) => rank.name === rankName)
      if (previousIndex >= 0 && currentIndex > previousIndex) rankUp = rankName
      localStorage.setItem(RANK_SEEN_KEY, rankName)
    } catch {
      // Storage can be unavailable (private mode); skip the announcement.
    }
  }

  const today = isoDate()

  const ringOffset = $derived(
    progress ? RING_CIRCUMFERENCE * (1 - progress.momentum / 100) : RING_CIRCUMFERENCE,
  )

  const radarPolygon = $derived(progress ? radarPoints(progress.stats.pillarCounts) : '')
  const heatmap = $derived(buildHeatmap(progress))

  function radarPoints(counts: Record<Pillar, number>, radius = 68, center = 96): string {
    const max = Math.max(1, ...PILLARS.map((pillar) => counts[pillar]))
    return PILLARS.map((pillar, index) => {
      const angle = (Math.PI * 2 * index) / PILLARS.length - Math.PI / 2
      const distance = (counts[pillar] / max) * radius
      const x = center + Math.cos(angle) * distance
      const y = center + Math.sin(angle) * distance
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
  }

  function axisPoint(index: number, radius = 68, center = 96): { x: number; y: number } {
    const angle = (Math.PI * 2 * index) / PILLARS.length - Math.PI / 2
    return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius }
  }

  function labelPoint(index: number): { x: number; y: number } {
    return axisPoint(index, 84, 96)
  }

  function buildRecap(data: AppProgress): RecapData {
    const weekStart = shiftDate(today, -6)
    const weekEntries = data.plan.filter(
      (entry) => entry.status === 'completed' && entry.date >= weekStart && entry.date <= today,
    )
    const pillarCounts: Record<Pillar, number> = {
      speed: 0,
      strength: 0,
      activity: 0,
      health: 0,
      cognition: 0,
    }
    for (const entry of weekEntries) {
      const pillar = pillarOf(entry.actionId)
      if (pillar) pillarCounts[pillar] += 1
    }

    return {
      weekStart,
      weekEnd: today,
      daysActive: new Set(weekEntries.map((entry) => entry.date)).size,
      completions: weekEntries.length,
      currentStreak: data.stats.currentStreak,
      longestStreak: data.stats.longestStreak,
      momentum: data.momentum,
      pillarCounts,
      unlocked: data.unlocked.size,
      totalAchievements: ACHIEVEMENT_RULES.length,
    }
  }

  async function onExportRecap(): Promise<void> {
    if (!progress) return
    recapBusy = true
    recapStatus = null
    try {
      const filename = await downloadWeeklyRecap(buildRecap(progress))
      recapStatus = `Saved ${filename}.`
    } catch (cause) {
      console.error('could not render the weekly recap:', cause)
      recapStatus = 'Could not render the recap image.'
    } finally {
      recapBusy = false
    }
  }

  function buildHeatmap(data: AppProgress | null) {
    if (!data) return []
    const done = new Set(data.stats.completedDates)
    return Array.from({ length: HEATMAP_DAYS }, (_, offset) => {
      const date = shiftDate(today, offset - (HEATMAP_DAYS - 1))
      return { date, done: done.has(date) }
    })
  }

  onMount(() => {
    void (async () => {
      try {
        progress = await loadProgress(today)
        announceRank(progress.rank.name)
      } catch (cause) {
        console.error('could not load progress:', cause)
        error = 'Could not read your local progress.'
      } finally {
        loading = false
      }
    })()
  })
</script>

<svelte:head>
  <title>Dashboard — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">Progress</p>
  <h1>Dashboard</h1>
  <p class="lede">Everything here is computed on this device. Nothing is sent anywhere.</p>
</header>

{#if rankUp}
  <section class="rank-up" role="status" aria-live="polite">
    <p class="rank-up-eyebrow">Rank up</p>
    <p class="rank-up-name">{rankUp}</p>
    <button type="button" class="rank-up-dismiss" onclick={() => (rankUp = null)}>
      Continue
    </button>
  </section>
{/if}

{#if error}
  <p class="error" role="alert">{error}</p>
{:else if loading}
  <p class="status" role="status">Loading your progress…</p>
{:else if progress}
  <div class="grid">
    <section class="card momentum" aria-labelledby="momentum-heading">
      <h2 id="momentum-heading">Momentum</h2>
      <svg viewBox="0 0 120 120" class="ring" role="img" aria-label={`Momentum ${progress.momentum} out of 100`}>
        <circle cx="60" cy="60" r={RING_RADIUS} class="ring-track" />
        <circle
          cx="60"
          cy="60"
          r={RING_RADIUS}
          class="ring-fill"
          stroke-dasharray={RING_CIRCUMFERENCE}
          stroke-dashoffset={ringOffset}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="58" class="ring-value" text-anchor="middle">{progress.momentum}</text>
        <text x="60" y="74" class="ring-unit" text-anchor="middle">/ 100</text>
      </svg>
      <p class="stat-line">
        {progress.stats.currentStreak} day streak · best {progress.stats.longestStreak}
      </p>
    </section>

    <section class="card" aria-labelledby="rank-heading">
      <h2 id="rank-heading">Rank</h2>
      <p class="rank-name">{progress.rank.name}</p>
      <p class="stat-line">{progress.points} forge points</p>
      {#if progress.rank.next}
        <div class="bar" role="img" aria-label={`${Math.round(progress.rank.progress * 100)} percent to ${progress.rank.next.name}`}>
          <div class="bar-fill" style:width={`${Math.round(progress.rank.progress * 100)}%`}></div>
        </div>
        <p class="stat-line">{progress.rank.next.at - progress.points} points to {progress.rank.next.name}</p>
      {:else}
        <p class="stat-line">Top rank reached.</p>
      {/if}
    </section>

    <section class="card radar" aria-labelledby="radar-heading">
      <h2 id="radar-heading">Pillar balance</h2>
      <svg viewBox="0 0 192 192" role="img" aria-label="Radar of completions per pillar">
        {#each PILLARS as _pillar, index (index)}
          {@const point = axisPoint(index)}
          <line x1="96" y1="96" x2={point.x} y2={point.y} class="axis" />
        {/each}
        <polygon points={radarPolygon} class="radar-fill" />
        {#each PILLARS as pillar, index (pillar)}
          {@const point = labelPoint(index)}
          <text x={point.x} y={point.y} class="axis-label" text-anchor="middle">{pillar.slice(0, 3)}</text>
        {/each}
      </svg>
      <ul class="pillar-list">
        {#each PILLARS as pillar (pillar)}
          <li><span>{pillar}</span><span class="count">{progress.stats.pillarCounts[pillar]}</span></li>
        {/each}
      </ul>
    </section>

    <section class="card heatmap-card" aria-labelledby="heatmap-heading">
      <h2 id="heatmap-heading">Last 28 days</h2>
      <ul class="heatmap">
        {#each heatmap as day (day.date)}
          <li class:done={day.done} title={day.date}>
            <span class="sr-only">{day.date}: {day.done ? 'completed' : 'no action'}</span>
          </li>
        {/each}
      </ul>
      <p class="stat-line">{progress.stats.completedDays} days forged in total</p>
    </section>
  </div>

  <section class="card recap-card" aria-labelledby="recap-heading">
    <h2 id="recap-heading">Weekly recap</h2>
    <p class="stat-line">
      A 1200×630 image of this week, generated on this device — ready to keep or share yourself.
    </p>
    <button class="recap-button" type="button" onclick={onExportRecap} disabled={recapBusy}>
      {recapBusy ? 'Rendering…' : 'Save recap image'}
    </button>
    {#if recapStatus}
      <p class="stat-line" role="status">{recapStatus}</p>
    {/if}
  </section>

  <section class="links" aria-labelledby="more-heading">
    <h2 id="more-heading">More</h2>
    <ul>
      <li><a href="/achievements">{progress.unlocked.size} of {ACHIEVEMENT_RULES.length} achievements unlocked</a></li>
      <li><a href="/assessments">{progress.assessments.length} assessment result(s)</a></li>
      <li><a href="/program">30-day program</a></li>
      <li><a href="/skill-tree">Skill tree</a></li>
      <li><a href="/tasks">Browse all tasks</a></li>
    </ul>
  </section>
{:else}
  <p class="status">No progress yet.</p>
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
  }

  .grid {
    display: grid;
    gap: var(--space-md);
    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  }

  .card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-md) var(--space-lg);
  }

  h2 {
    margin: 0 0 var(--space-sm);
    font-size: 0.95rem;
    color: var(--color-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .ring {
    width: 132px;
    height: 132px;
    display: block;
    margin: 0 auto;
  }

  .ring-track {
    fill: none;
    stroke: var(--color-border);
    stroke-width: 10;
  }

  .ring-fill {
    fill: none;
    stroke: var(--color-accent);
    stroke-width: 10;
    stroke-linecap: round;
    transition: stroke-dashoffset 300ms ease;
  }

  .ring-value {
    fill: var(--color-text);
    font-family: var(--font-numeric);
    font-size: 26px;
    font-weight: 700;
  }

  .ring-unit {
    fill: var(--color-muted);
    font-size: 11px;
  }

  .stat-line {
    margin: var(--space-sm) 0 0;
    color: var(--color-muted);
    font-size: 0.88rem;
  }

  .rank-name {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 700;
    color: var(--color-accent-soft);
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

  .radar svg {
    width: 100%;
    max-width: 240px;
    display: block;
    margin: 0 auto;
  }

  .axis {
    stroke: var(--color-border);
    stroke-width: 1;
  }

  .axis-label {
    fill: var(--color-muted);
    font-size: 9px;
    text-transform: uppercase;
  }

  .radar-fill {
    fill: rgb(255 106 0 / 25%);
    stroke: var(--color-accent);
    stroke-width: 2;
  }

  .pillar-list {
    list-style: none;
    margin: var(--space-md) 0 0;
    padding: 0;
    display: grid;
    gap: 2px;
    font-size: 0.86rem;
    color: var(--color-muted);
  }

  .pillar-list li {
    display: flex;
    justify-content: space-between;
    text-transform: capitalize;
  }

  .count {
    font-family: var(--font-numeric);
    color: var(--color-text);
  }

  .heatmap {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(14, 1fr);
    gap: 4px;
  }

  .heatmap li {
    aspect-ratio: 1;
    border-radius: 3px;
    background: var(--color-surface-raised);
    border: 1px solid var(--color-border);
  }

  .heatmap li.done {
    background: var(--color-accent);
    border-color: var(--color-accent-alt);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .recap-card {
    margin-top: var(--space-md);
  }

  .recap-button {
    margin-top: var(--space-sm);
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: var(--radius-md);
    background: var(--color-accent);
    color: var(--color-on-accent);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .recap-button:disabled {
    opacity: 0.6;
    cursor: progress;
  }

  .recap-button:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  .links {
    margin-top: var(--space-lg);
  }

  .links ul {
    margin: 0;
    padding-left: var(--space-lg);
    color: var(--color-muted);
  }

  .links a {
    color: var(--color-accent-soft);
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-muted);
  }

  .rank-up {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-sm) var(--space-md);
    margin: 0 0 var(--space-lg);
    padding: var(--space-md) var(--space-lg);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-lg);
    background:
      radial-gradient(circle at 12% 50%, rgb(255 106 0 / 28%), transparent 62%),
      var(--color-surface);
    animation: rank-up-arrive 420ms ease-out both;
  }

  .rank-up-eyebrow {
    margin: 0;
    font-size: 0.75rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-accent-alt);
  }

  .rank-up-name {
    margin: 0;
    flex: 1 1 auto;
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--color-accent-soft);
  }

  .rank-up-dismiss {
    font: inherit;
    padding: 0.45rem 1.1rem;
    border-radius: 999px;
    border: 1px solid var(--color-accent);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
  }

  .rank-up-dismiss:hover {
    background: var(--color-surface-raised);
  }

  .rank-up-dismiss:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  @keyframes rank-up-arrive {
    from {
      opacity: 0;
      transform: translateY(-8px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ring-fill {
      transition: none;
    }

    .rank-up {
      animation: none;
    }
  }
</style>
