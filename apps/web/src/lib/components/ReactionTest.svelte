<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onDestroy } from 'svelte'
  import { REACTION_TRIALS, reactionScore } from '@dailyforge/core'

  let { onresult }: { onresult: (score: number) => void } = $props()

  type Phase = 'idle' | 'waiting' | 'ready' | 'done'

  let phase = $state<Phase>('idle')
  let trials = $state<number[]>([])
  let stimulusAt = 0
  let message = $state('Five trials. Tap the pad as soon as it lights up.')
  let score = $state(0)
  let timer: ReturnType<typeof setTimeout> | undefined

  onDestroy(() => clearTimeout(timer))

  function start() {
    trials = []
    score = 0
    nextTrial()
  }

  function nextTrial() {
    phase = 'waiting'
    message = 'Wait for the flash…'
    const delay = 700 + Math.random() * 1300
    timer = setTimeout(() => {
      stimulusAt = performance.now()
      phase = 'ready'
      message = 'Now!'
    }, delay)
  }

  function tap() {
    if (phase !== 'ready') return
    const elapsed = Math.round(performance.now() - stimulusAt)
    const next = [...trials, elapsed]
    trials = next

    if (next.length >= REACTION_TRIALS) {
      const result = reactionScore(next)
      score = result
      phase = 'done'
      message = `Median reaction ${result} ms.`
      onresult(result)
      return
    }
    message = `${next.length} of ${REACTION_TRIALS} done — ${elapsed} ms.`
    nextTrial()
  }
</script>

<section class="test" aria-labelledby="reaction-heading">
  <h2 id="reaction-heading">Reaction time</h2>
  <p class="hint">
    Median of five trials, first trial discarded. Browser timers are accurate to roughly
    16 ms, so treat small differences as noise.
  </p>

  <p class="status" role="status">{message}</p>

  {#if phase === 'idle' || phase === 'done'}
    <button type="button" class="primary" onclick={start}>
      {phase === 'idle' ? 'Start reaction test' : 'Run again'}
    </button>
  {:else}
    <button
      type="button"
      class="pad"
      class:lit={phase === 'ready'}
      onclick={tap}
      aria-label="Reaction pad: tap when it lights up"
    >
      {phase === 'ready' ? 'TAP' : '…'}
    </button>
  {/if}

  {#if phase === 'done'}
    <p class="result">Score: <strong>{score} ms</strong></p>
  {/if}

  {#if trials.length > 0}
    <p class="trials">Trials: {trials.join(', ')} ms</p>
  {/if}
</section>

<style>
  .test {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
  }

  h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1.1rem;
  }

  .hint {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.88rem;
  }

  .status {
    margin: 0 0 var(--space-md);
    font-family: var(--font-numeric);
    color: var(--color-text);
  }

  .primary {
    padding: 0.7rem var(--space-lg);
    background: var(--color-accent);
    color: var(--color-on-accent);
    border: none;
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .pad {
    width: 100%;
    min-height: 8rem;
    border-radius: var(--radius-md);
    border: 2px solid var(--color-border);
    background: var(--color-surface-raised);
    color: var(--color-muted);
    font: inherit;
    font-size: 1.4rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    cursor: pointer;
  }

  .pad.lit {
    background: var(--color-accent);
    border-color: var(--color-accent-soft);
    color: var(--color-on-accent);
  }

  .primary:focus-visible,
  .pad:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  .result {
    margin: var(--space-md) 0 0;
    color: var(--color-success);
  }

  .trials {
    margin: var(--space-xs) 0 0;
    color: var(--color-muted);
    font-family: var(--font-numeric);
    font-size: 0.8rem;
  }
</style>
