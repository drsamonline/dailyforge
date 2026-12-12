<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  let {
    type,
    title,
    description,
    label,
    unit,
    min,
    max,
    step = 1,
    onresult,
  }: {
    type: string
    title: string
    description: string
    label: string
    unit: string
    min: number
    max: number
    step?: number
    onresult: (score: number) => void
  } = $props()

  let value = $state<number | null>(null)

  const valid = $derived(
    typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max,
  )

  function submit() {
    if (!valid || typeof value !== 'number') return
    onresult(value)
  }
</script>

<section class="manual" aria-labelledby={`${type}-heading`}>
  <h2 id={`${type}-heading`}>{title}</h2>
  <p id={`${type}-hint`} class="hint">{description}</p>

  <label for={`${type}-value`}>{label}</label>
  <div class="row">
    <input
      id={`${type}-value`}
      type="number"
      inputmode="numeric"
      {min}
      {max}
      {step}
      bind:value
      aria-describedby={`${type}-hint ${type}-range`}
      placeholder="—"
    />
    <span id={`${type}-range`} class="unit">{unit} · {min}–{max}</span>
  </div>

  <button type="button" class="save" disabled={!valid} onclick={submit}>Save result</button>
</section>

<style>
  .manual {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-md) var(--space-lg);
  }

  h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1rem;
  }

  .hint {
    margin: 0 0 var(--space-md);
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  label {
    display: block;
    margin-bottom: var(--space-xs);
    font-size: 0.85rem;
    color: var(--color-text);
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    margin-bottom: var(--space-md);
  }

  input {
    width: 7rem;
    padding: 0.55rem var(--space-sm);
    background: var(--color-surface-raised);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font: inherit;
    font-family: var(--font-numeric);
  }

  input:focus-visible,
  .save:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .unit {
    color: var(--color-muted);
    font-size: 0.85rem;
    font-family: var(--font-numeric);
  }

  .save {
    padding: 0.6rem var(--space-lg);
    border: none;
    border-radius: var(--radius-md);
    background: var(--color-accent);
    color: var(--color-on-accent);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .save:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
</style>
