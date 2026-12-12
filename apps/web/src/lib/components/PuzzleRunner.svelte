<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import type { ContentDifficulty, PuzzleKind } from '@dailyforge/content'
  import MathTask from './MathTask.svelte'
  import MemoryTest from './MemoryTest.svelte'
  import ReactionTest from './ReactionTest.svelte'
  import SudokuTask from './SudokuTask.svelte'

  /**
   * Renders whichever puzzle a task uses. One place decides that mapping so the
   * Today screen and the task library cannot drift apart.
   */
  let {
    puzzle,
    difficulty,
    ondone = () => {},
  }: { puzzle: PuzzleKind; difficulty: ContentDifficulty; ondone?: () => void } = $props()
</script>

{#if puzzle === 'sudoku'}
  <SudokuTask {difficulty} {ondone} />
{:else if puzzle === 'math'}
  <MathTask {difficulty} {ondone} />
{:else if puzzle === 'reaction'}
  <ReactionTest onresult={ondone} />
{:else}
  <MemoryTest onresult={ondone} />
{/if}
