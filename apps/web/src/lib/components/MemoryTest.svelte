<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onDestroy } from 'svelte'
  import { MEMORY_DIGITS, MEMORY_ROUNDS, memoryScore, randomDigits } from '@dailyforge/core'

  let { onresult }: { onresult: (score: number) => void } = $props()

  type Phase = 'idle' | 'showing' | 'answering' | 'done'

  let phase = $state<Phase>('idle')
  let round = $state(0)
  let current = $state('')
  let answer = $state('')
  let expected = $state<string[]>([])
  let answers = $state<string[]>([])
  let message = $state('Three rounds of six digits. Study each number, then type it back.')
  let score = $state(0)
  let input: HTMLInputElement | undefined = $state()
  let timer: ReturnType<typeof setTimeout> | undefined

  onDestroy(() => clearTimeout(timer))

  function start() {
    round = 0
    expected = []
    answers = []
    score = 0
    showRound()
  }

  function showRound() {
    current = randomDigits(MEMORY_DIGITS)
    answer = ''
    phase = 'showing'
    message = `Round ${round + 1} of ${MEMORY_ROUNDS}: memorise this number.`
    timer = setTimeout(() => {
      phase = 'answering'
      message = `Round ${round + 1} of ${MEMORY_ROUNDS}: type the number you saw.`
      input?.focus()
    }, 1800)
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (phase !== 'answering') return

    const nextExpected = [...expected, current]
    const nextAnswers = [...answers, answer]
    expected = nextExpected
    answers = nextAnswers

    if (nextAnswers.length >= MEMORY_ROUNDS) {
      const result = memoryScore(nextExpected, nextAnswers)
      score = result
      phase = 'done'
      message = `Memory score ${result} of 100.`
      onresult(result)
      return
    }
    round += 1
    showRound()
  }
</script>

<section class="test" aria-labelledby="memory-heading">
  <h2 id="memory-heading">Memory recall</h2>
  <p class="hint">
    Three rounds of six digits, scored digit by digit. Reading the digits out loud helps —
    that is the point.
  </p>

  <p class="status" role="status">{message}</p>

  {#if phase === 'idle' || phase === 'done'}
    <button type="button" class="primary" onclick={start}>
      {phase === 'idle' ? 'Start memory test' : 'Run again'}
    </button>
  {:else if phase === 'showing'}
    <p class="digits" aria-label={`Number to memorise: ${current}`}>{current}</p>
  {:else}
    <form onsubmit={submit}>
      <label for="memory-answer">Your answer</label>
      <input
        id="memory-answer"
        bind:this={input}
        bind:value={answer}
        inputmode="numeric"
        autocomplete="off"
        maxlength={MEMORY_DIGITS}
      />
      <button type="submit" class="primary">Next</button>
    </form>
  {/if}

  {#if phase === 'done'}
    <p class="result">Score: <strong>{score} / 100</strong></p>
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
    color: var(--color-text);
  }

  .digits {
    margin: 0;
    font-family: var(--font-numeric);
    font-size: 2.4rem;
    letter-spacing: 0.18em;
    text-align: center;
    color: var(--color-accent-soft);
    padding: var(--space-md) 0;
  }

  form {
    display: grid;
    gap: var(--space-sm);
  }

  label {
    font-size: 0.85rem;
    color: var(--color-muted);
  }

  input {
    padding: 0.7rem var(--space-sm);
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-family: var(--font-numeric);
    font-size: 1.2rem;
    letter-spacing: 0.15em;
  }

  input:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .primary {
    justify-self: start;
    padding: 0.6rem var(--space-lg);
    background: var(--color-accent);
    color: var(--color-on-accent);
    border: none;
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .primary:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  .result {
    margin: var(--space-md) 0 0;
    color: var(--color-success);
  }
</style>
