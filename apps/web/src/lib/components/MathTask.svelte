<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { mathQuestions, type Difficulty, type MathQuestion } from '@dailyforge/core'

  let {
    difficulty,
    ondone,
  }: { difficulty: Difficulty; ondone: () => void } = $props()

  let questions = $state<MathQuestion[]>([])
  let index = $state(0)
  let answer = $state('')
  let correct = $state(0)
  let feedback = $state<string | null>(null)
  let finished = $state(false)
  let input: HTMLInputElement | undefined = $state()

  const current = $derived(questions[index])
  const passed = $derived(correct >= 2)

  function start() {
    questions = mathQuestions(difficulty, Math.floor(Math.random() * 2 ** 32))
    index = 0
    answer = ''
    correct = 0
    feedback = null
    finished = false
    input?.focus()
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!current) return
    const given = Number.parseInt(answer.trim(), 10)

    if (Number.isNaN(given)) {
      feedback = 'Type a whole number.'
      return
    }

    const right = given === current.answer
    if (right) correct += 1
    feedback = right ? 'Correct.' : `Not quite — the answer is ${current.answer}.`
    answer = ''

    if (index + 1 >= questions.length) {
      finished = true
      if (correct >= 2) ondone()
      return
    }
    index += 1
    input?.focus()
  }

  onMount(start)
</script>

<section class="math" aria-labelledby="math-heading">
  <h2 id="math-heading">Answer in your head</h2>

  {#if !finished && current}
    <p class="progress">Question {index + 1} of {questions.length} · {correct} correct</p>
    <form onsubmit={submit}>
      <label for="math-answer">{current.prompt} =</label>
      <input
        id="math-answer"
        bind:this={input}
        bind:value={answer}
        inputmode="numeric"
        autocomplete="off"
        aria-describedby="math-feedback"
      />
      <button type="submit" class="primary">Submit</button>
    </form>
    <p id="math-feedback" class="feedback" role="status">{feedback ?? ''}</p>
  {:else}
    <p class="result" role="status">
      Score: {correct} of {questions.length}.
      {#if passed}
        Passed — mark the task complete below.
      {:else}
        Two correct passes. Try again when you are ready.
      {/if}
    </p>
    <button type="button" class="primary" onclick={start}>New questions</button>
  {/if}
</section>

<style>
  .math {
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

  .progress {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-family: var(--font-numeric);
    font-size: 0.85rem;
  }

  form {
    display: grid;
    gap: var(--space-sm);
  }

  label {
    font-family: var(--font-numeric);
    font-size: 1.6rem;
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
    max-width: 12rem;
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
    outline-offset: 2px;
  }

  .feedback {
    margin: var(--space-sm) 0 0;
    min-height: 1.4rem;
    color: var(--color-muted);
  }

  .result {
    margin: 0 0 var(--space-md);
    color: var(--color-text);
  }
</style>
