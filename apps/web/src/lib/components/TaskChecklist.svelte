<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { untrack } from 'svelte'

  let {
    steps,
    ondone,
  }: { steps: readonly string[]; ondone: () => void } = $props()

  let checked = $state<boolean[]>(untrack(() => steps.map(() => false)))
  let announced = false

  const done = $derived(checked.filter(Boolean).length)
  const total = $derived(steps.length)
  const complete = $derived(done === total)

  function toggle(index: number) {
    const next = [...checked]
    next[index] = !next[index]
    checked = next
    if (next.every(Boolean) && !announced) {
      announced = true
      ondone()
    }
  }
</script>

<section class="checklist" aria-labelledby="checklist-heading">
  <h2 id="checklist-heading">Work through the steps</h2>

  <ol class="items">
    {#each steps as step, index (step)}
      <li>
        <label class="item" class:done={checked[index]}>
          <input
            type="checkbox"
            checked={checked[index] ?? false}
            onchange={() => toggle(index)}
          />
          <span>{step}</span>
        </label>
      </li>
    {/each}
  </ol>

  <p class="status" role="status">
    {#if complete}
      All steps ticked — mark the task complete below.
    {:else}
      {done} of {total} steps done.
    {/if}
  </p>
</section>

<style>
  .checklist {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-lg);
  }

  h2 {
    margin: 0 0 var(--space-md);
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-muted);
  }

  .items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-sm);
    counter-reset: step;
  }

  li {
    counter-increment: step;
  }

  .item {
    display: flex;
    gap: var(--space-sm);
    align-items: flex-start;
    padding: var(--space-sm);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 0.95rem;
  }

  .item::before {
    content: counter(step);
    font-family: var(--font-numeric);
    color: var(--color-accent-soft);
    min-width: 1.2rem;
  }

  .item.done span {
    color: var(--color-muted);
    text-decoration: line-through;
  }

  .item input {
    width: 1.15rem;
    height: 1.15rem;
    margin-top: 0.15rem;
    accent-color: var(--color-accent);
  }

  .item:focus-within {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .status {
    margin: var(--space-md) 0 0;
    color: var(--color-muted);
    font-size: 0.9rem;
  }
</style>
