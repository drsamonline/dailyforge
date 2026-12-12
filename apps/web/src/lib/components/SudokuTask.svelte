<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import {
    generateSudoku,
    sudokuConflicts,
    sudokuSizeFor,
    sudokuSolved,
    type Difficulty,
    type SudokuPuzzle,
  } from '@dailyforge/core'

  let {
    difficulty,
    ondone,
  }: { difficulty: Difficulty; ondone: () => void } = $props()

  let puzzle = $state<SudokuPuzzle | null>(null)
  let board = $state<number[]>([])
  let message = $state('Fill every cell. Each row, column and box takes 1–9 once.')
  let solved = $state(false)
  let revealed = $state(false)

  const size = $derived(puzzle?.size ?? 4)
  const conflicts = $derived(puzzle ? sudokuConflicts(board, puzzle.size) : [])
  const empty = $derived(board.filter((value) => value === 0).length)

  function newPuzzle() {
    const next = generateSudoku(sudokuSizeFor(difficulty), Math.floor(Math.random() * 2 ** 32))
    puzzle = next
    board = [...next.puzzle]
    solved = false
    revealed = false
    message = `Fill every cell. Each row, column and ${next.boxW}×${next.boxH} box takes 1–${next.size} once.`
  }

  function setCell(index: number, raw: string) {
    if (!puzzle || solved) return
    const digit = Number.parseInt(raw.replace(/\D/g, '').slice(-1), 10)
    const next = [...board]
    next[index] = Number.isNaN(digit) ? 0 : digit
    board = next
  }

  function writeCell(index: number, value: number) {
    if (!puzzle || solved) return
    const next = [...board]
    next[index] = value
    board = next
  }

  function check() {
    if (!puzzle) return
    if (sudokuSolved(board, puzzle.size)) {
      solved = true
      message = 'Solved. Nicely done.'
      ondone()
      return
    }
    revealed = true
    message =
      empty > 0
        ? `${empty} cell${empty === 1 ? '' : 's'} still empty.`
        : `Some numbers clash — ${conflicts.length} cell${conflicts.length === 1 ? '' : 's'} highlighted.`
  }

  function boxBorder(row: number, col: number, which: 'top' | 'left'): boolean {
    const boxH = puzzle?.boxH ?? 2
    const boxW = puzzle?.boxW ?? 2
    return which === 'top' ? row > 0 && row % boxH === 0 : col > 0 && col % boxW === 0
  }

  onMount(newPuzzle)
</script>

<section class="sudoku" aria-labelledby="sudoku-heading">
  <h2 id="sudoku-heading">Solve the grid</h2>
  <p class="status" role="status">{message}</p>

  {#if puzzle}
    <div
      class="grid"
      style:grid-template-columns={`repeat(${size}, 1fr)`}
      role="group"
      aria-label={`${size} by ${size} sudoku grid`}
    >
      {#each board as value, index (index)}
        {@const row = Math.floor(index / size)}
        {@const col = index % size}
        {@const given = (puzzle.puzzle[index] ?? 0) !== 0}
        <input
          type="text"
          inputmode="numeric"
          maxlength="1"
          class="cell"
          class:given
          class:clash={conflicts.includes(index)}
          class:wrong={revealed && value !== puzzle.solution[index]}
          class:box-top={boxBorder(row, col, 'top')}
          class:box-left={boxBorder(row, col, 'left')}
          aria-label={`Row ${row + 1} column ${col + 1}`}
          aria-invalid={conflicts.includes(index)}
          disabled={given || solved}
          value={value === 0 ? '' : String(value)}
          oninput={(event) => setCell(index, event.currentTarget.value)}
        />
      {/each}
    </div>

    <div class="pad" role="group" aria-label="Number pad">
      {#each Array.from({ length: size }, (_, i) => i + 1) as digit (digit)}
        <button
          type="button"
          class="digit"
          onclick={() => writeCell(board.findIndex((value) => value === 0), digit)}
          disabled={solved || empty === 0}
        >
          {digit}
        </button>
      {/each}
    </div>
    <p class="hint">The number pad fills the first empty cell; tap a cell to type directly.</p>

    <div class="controls">
      <button type="button" class="primary" onclick={check} disabled={solved}>Check</button>
      <button type="button" class="ghost" onclick={newPuzzle}>New puzzle</button>
    </div>
  {/if}

  {#if solved}
    <p class="done">Solved — mark the task complete below.</p>
  {/if}
</section>

<style>
  .sudoku {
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

  .status {
    margin: 0 0 var(--space-md);
    color: var(--color-text);
    font-size: 0.9rem;
  }

  .grid {
    display: grid;
    gap: 0;
    max-width: 27rem;
    border: 2px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .cell {
    width: 100%;
    aspect-ratio: 1;
    border: 1px solid var(--color-border);
    border-radius: 0;
    background: var(--color-surface-raised);
    color: var(--color-accent-soft);
    font-family: var(--font-numeric);
    font-size: 1.1rem;
    text-align: center;
    padding: 0;
  }

  .cell.given {
    background: var(--color-surface);
    color: var(--color-text);
    font-weight: 700;
  }

  .cell.box-top {
    border-top: 2px solid var(--color-border-strong);
  }

  .cell.box-left {
    border-left: 2px solid var(--color-border-strong);
  }

  .cell.clash {
    border-color: var(--color-danger);
    box-shadow: inset 0 0 0 1px var(--color-danger);
  }

  .cell.wrong {
    color: var(--color-danger);
  }

  .cell:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: -2px;
  }

  .pad {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-xs);
    margin-top: var(--space-md);
  }

  .digit {
    width: 2.4rem;
    height: 2.4rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background: var(--color-surface-raised);
    color: var(--color-text);
    font: inherit;
    font-family: var(--font-numeric);
    cursor: pointer;
  }

  .digit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .hint {
    margin: var(--space-xs) 0 0;
    color: var(--color-muted);
    font-size: 0.8rem;
  }

  .controls {
    display: flex;
    gap: var(--space-sm);
    margin-top: var(--space-md);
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

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  button:focus-visible,
  .digit:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .done {
    margin: var(--space-md) 0 0;
    color: var(--color-success);
  }
</style>
