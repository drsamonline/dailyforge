<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte'

  let {
    seconds,
    ondone,
    hint = 'Start the timer, do the task, and the button unlocks when the time is up.',
  }: { seconds: number; ondone: () => void; hint?: string } = $props()

  let remaining = $state(untrack(() => seconds))
  let running = $state(false)
  let finished = $state(false)
  let timer: ReturnType<typeof setInterval> | undefined

  const elapsed = $derived(Math.round(((seconds - remaining) / seconds) * 100))
  const clock = $derived(
    `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`,
  )

  onDestroy(() => clearInterval(timer))

  function tick() {
    remaining -= 1
    if (remaining <= 0) {
      clearInterval(timer)
      remaining = 0
      running = false
      finished = true
      ondone()
    }
  }

  function start() {
    if (finished) return
    running = true
    clearInterval(timer)
    timer = setInterval(tick, 1000)
  }

  function pause() {
    clearInterval(timer)
    running = false
  }

  function reset() {
    clearInterval(timer)
    running = false
    finished = false
    remaining = seconds
  }
</script>

<section class="timer" aria-labelledby="timer-heading">
  <h2 id="timer-heading">Run the timer</h2>

  <p class="clock" role="timer" aria-live="off">{clock}</p>
  <div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={elapsed}>
    <div class="bar-fill" style:width={`${elapsed}%`}></div>
  </div>

  <p class="status" role="status">
    {#if finished}
      Time is up — mark the task complete below.
    {:else if running}
      Running — {Math.ceil(remaining / 60)} min to go.
    {:else if remaining < seconds}
      Paused.
    {:else}
      {Math.round(seconds / 60)} minutes. {hint}
    {/if}
  </p>

  <div class="controls">
    {#if !running && !finished}
      <button type="button" class="primary" onclick={start}>
        {remaining < seconds ? 'Resume' : 'Start timer'}
      </button>
    {/if}
    {#if running}
      <button type="button" class="ghost" onclick={pause}>Pause</button>
    {/if}
    {#if remaining < seconds}
      <button type="button" class="ghost" onclick={reset}>Reset</button>
    {/if}
  </div>
</section>

<style>
  .timer {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
  }

  h2 {
    margin: 0 0 var(--space-sm);
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-muted);
  }

  .clock {
    margin: 0;
    font-family: var(--font-numeric);
    font-size: 2.6rem;
    font-weight: 700;
    line-height: 1.1;
  }

  .bar {
    height: 8px;
    background: var(--color-border);
    border-radius: 999px;
    overflow: hidden;
    margin: var(--space-sm) 0;
  }

  .bar-fill {
    height: 100%;
    background: var(--color-accent);
    transition: width 400ms linear;
  }

  .status {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  .controls {
    display: flex;
    gap: var(--space-sm);
    flex-wrap: wrap;
  }

  button {
    padding: 0.6rem var(--space-lg);
    border-radius: var(--radius-md);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    border: 1px solid transparent;
  }

  .primary {
    background: var(--color-accent);
    color: var(--color-on-accent);
  }

  .ghost {
    background: transparent;
    border-color: var(--color-border);
    color: var(--color-text);
  }

  button:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .bar-fill {
      transition: none;
    }
  }
</style>
