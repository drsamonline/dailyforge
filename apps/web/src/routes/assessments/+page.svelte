<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { AssessmentType } from '@dailyforge/core'
  import { AssessmentRepo } from '@dailyforge/storage'
  import ManualAssessment from '#lib/components/ManualAssessment.svelte'
  import MemoryTest from '#lib/components/MemoryTest.svelte'
  import ReactionTest from '#lib/components/ReactionTest.svelte'
  import { loadProgress } from '#lib/appData'

  interface Row {
    id: string
    type: AssessmentType
    score: number
    takenAt: number
  }

  interface Trend {
    type: AssessmentType
    latest: number
    delta: number
    count: number
    points: string
  }

  let history = $state<Row[]>([])
  let status = $state<string | null>(null)
  let error = $state<string | null>(null)
  let loading = $state(true)

  const LABEL: Record<AssessmentType, string> = {
    reaction: 'Reaction',
    memory: 'Memory',
    grip: 'Grip hang',
    balance: 'Balance hold',
    'resting-hr': 'Resting heart rate',
  }

  const UNIT: Record<AssessmentType, string> = {
    reaction: ' ms',
    memory: ' / 100',
    grip: ' s',
    balance: ' s',
    'resting-hr': ' bpm',
  }

  const trends = $derived(buildTrends(history))

  function sparkline(values: readonly number[]): string {
    // Rows arrive newest-first; plot oldest to newest left to right.
    const ordered = [...values].reverse()
    if (ordered.length < 2) return ''
    const min = Math.min(...ordered)
    const max = Math.max(...ordered)
    const span = max - min || 1
    return ordered
      .map((value, index) => {
        const x = (index / (ordered.length - 1)) * 100
        const y = 28 - ((value - min) / span) * 24
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  }

  function buildTrends(rows: Row[]): Trend[] {
    return (Object.keys(LABEL) as AssessmentType[])
      .map((type) => {
        const values = rows.filter((row) => row.type === type).map((row) => row.score)
        const latest = values[0]
        const first = values.at(-1)
        if (latest === undefined || first === undefined) return null
        return {
          type,
          latest,
          delta: latest - first,
          count: values.length,
          points: sparkline(values.slice(0, 10)),
        }
      })
      .filter((trend): trend is Trend => trend !== null)
  }

  async function refresh() {
    history = (await new AssessmentRepo().listAll()) as Row[]
  }

  async function save(type: AssessmentType, score: number) {
    try {
      await new AssessmentRepo().create({ type, score, takenAt: Date.now() })
      status = `${LABEL[type]} result saved on this device.`
      await refresh()
      // Assessment achievements unlock from these results.
      await loadProgress()
    } catch (cause) {
      console.error('could not save the assessment:', cause)
      error = 'Could not save the result.'
    }
  }

  onMount(() => {
    void (async () => {
      try {
        await refresh()
      } catch (cause) {
        console.error('could not read assessments:', cause)
        error = 'Could not read your saved results.'
      } finally {
        loading = false
      }
    })()
  })
</script>

<svelte:head>
  <title>Assessments — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">Checkpoints</p>
  <h1>Assessments</h1>
  <p class="lede">
    Five optional self-checks: two timed drills and three numbers you log yourself. Results
    stay on this device and are never compared with anyone else. None of them is a diagnosis.
  </p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{/if}

{#if status}
  <p class="status" role="status">{status}</p>
{/if}

<div class="tests">
  <ReactionTest onresult={(score) => void save('reaction', score)} />
  <MemoryTest onresult={(score) => void save('memory', score)} />
</div>

<h2 class="section-heading">Log a check</h2>
<p class="section-hint">No equipment needed for the balance hold; skip any check that is not safe for you.</p>
<div class="tests">
  <ManualAssessment
    type="grip"
    title="Grip hang"
    description="Hang from a bar and note the seconds held. Skip this if you do not have a safe bar or grip."
    label="Held for"
    unit="seconds"
    min={1}
    max={600}
    onresult={(score) => void save('grip', score)}
  />
  <ManualAssessment
    type="balance"
    title="Balance hold"
    description="Stand on one leg, eyes open, and note the seconds before you need to steady yourself. Use a wall nearby."
    label="Held for"
    unit="seconds"
    min={1}
    max={600}
    onresult={(score) => void save('balance', score)}
  />
  <ManualAssessment
    type="resting-hr"
    title="Resting heart rate"
    description="Sit quietly for a few minutes, then count your pulse for a full minute. This is a log, not a medical reading."
    label="Beats per minute"
    unit="bpm"
    min={30}
    max={220}
    onresult={(score) => void save('resting-hr', score)}
  />
</div>

<section class="trends" aria-labelledby="trends-heading">
  <h2 id="trends-heading">Progress timeline</h2>
  {#if trends.length === 0}
    <p class="muted">Trends appear after your first result.</p>
  {:else}
    <ul class="trend-list">
      {#each trends as trend (trend.type)}
        <li class="trend">
          <div class="trend-head">
            <h3>{LABEL[trend.type]}</h3>
            <p class="trend-latest">{trend.latest}{UNIT[trend.type]}</p>
          </div>
          {#if trend.points}
            <svg
              viewBox="0 0 100 32"
              class="spark"
              role="img"
              aria-label={`${LABEL[trend.type]} trend over ${trend.count} results, latest ${trend.latest}${UNIT[trend.type]}`}
            >
              <polyline points={trend.points} />
            </svg>
          {:else}
            <p class="muted small">One result so far.</p>
          {/if}
          <p class="trend-meta">
            {trend.count} result{trend.count === 1 ? '' : 's'}
            {#if trend.count > 1}
              · {trend.delta === 0
                ? 'no change'
                : `${trend.delta > 0 ? '+' : ''}${trend.delta}${UNIT[trend.type]} since first`}
            {/if}
          </p>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<section class="history" aria-labelledby="history-heading">
  <h2 id="history-heading">Saved results</h2>
  {#if loading}
    <p class="muted">Loading results…</p>
  {:else if history.length === 0}
    <p class="muted">No results yet. Run a test above to start tracking.</p>
  {:else}
    <table>
      <caption class="sr-only">Assessment results, newest first</caption>
      <thead>
        <tr>
          <th scope="col">Test</th>
          <th scope="col">Score</th>
          <th scope="col">Date</th>
        </tr>
      </thead>
      <tbody>
        {#each history as row (row.id)}
          <tr>
            <td>{LABEL[row.type]}</td>
            <td class="score">{row.score}{UNIT[row.type]}</td>
            <td>
              <time datetime={new Date(row.takenAt).toISOString()}>
                {new Date(row.takenAt).toLocaleDateString()}
              </time>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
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
    max-width: 52ch;
  }

  .tests {
    display: grid;
    gap: var(--space-md);
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  }

  .history {
    margin-top: var(--space-xl);
  }

  .section-heading {
    margin: var(--space-xl) 0 var(--space-xs);
  }

  .section-hint {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  .trends {
    margin-top: var(--space-xl);
  }

  .trend-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-sm);
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  }

  .trend {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-md);
  }

  .trend-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-sm);
  }

  .trend h3 {
    margin: 0;
    font-size: 0.9rem;
  }

  .trend-latest {
    margin: 0;
    font-family: var(--font-numeric);
    color: var(--color-accent-soft);
    font-weight: 700;
  }

  .spark {
    display: block;
    width: 100%;
    height: 40px;
    margin-top: var(--space-sm);
  }

  .spark polyline {
    fill: none;
    stroke: var(--color-accent);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .trend-meta {
    margin: var(--space-xs) 0 0;
    color: var(--color-muted);
    font-size: 0.8rem;
  }

  .small {
    margin: var(--space-sm) 0 0;
    font-size: 0.8rem;
  }

  h2 {
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-muted);
    margin: 0 0 var(--space-sm);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }

  th,
  td {
    text-align: left;
    padding: var(--space-sm);
    border-bottom: 1px solid var(--color-border);
  }

  th {
    color: var(--color-muted);
    font-weight: 600;
  }

  .score {
    font-family: var(--font-numeric);
  }

  .muted {
    color: var(--color-muted);
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-success);
    margin: 0 0 var(--space-md);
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
</style>
