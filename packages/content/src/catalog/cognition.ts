// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { Action } from '../schema'

/** Cognition pillar — 9 tasks, three per difficulty. */
export const COGNITION_ACTIONS: readonly Action[] = [
  {
    id: 'cognition-sudoku-4',
    pillar: 'cognition',
    difficulty: 'easy',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'sudoku',
    title: '4×4 sudoku',
    instructions: 'Solve a small 4×4 grid — every row, column and box holds 1–4 once.',
    steps: [
      'Read the numbers already filled in.',
      'Fill the empty cells so each row, column and 2×2 box has 1, 2, 3 and 4 exactly once.',
      'Use the number pad or your keyboard; wrong entries are flagged, not punished.',
      'Press “Check” when the grid is full.',
    ],
    durationSec: 300,
    whyItWorks:
      'Constraint puzzles train working memory and deductive reasoning in a closed, low-stakes system.',
    citation:
      'Diamond, 2013, Annual Review of Psychology — Executive functions',
  },
  {
    id: 'cognition-memory-span',
    pillar: 'cognition',
    difficulty: 'easy',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'memory',
    title: 'Digit span recall',
    instructions: 'Three rounds: memorise six digits, then type them back.',
    steps: [
      'Press start and study the number that appears.',
      'When it disappears, type the digits in the same order.',
      'Repeat for three rounds; each is scored digit by digit.',
      'Say the digits aloud on the next round — it is a legitimate strategy.',
    ],
    durationSec: 180,
    whyItWorks:
      'Digit span is a classic measure of verbal short-term memory and chunking strategy.',
    citation:
      'Miller, 1956, Psychological Review — The magical number seven, plus or minus two',
  },
  {
    id: 'cognition-math-easy',
    pillar: 'cognition',
    difficulty: 'easy',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'math',
    title: 'Mental arithmetic',
    instructions: 'Three arithmetic questions answered in your head.',
    steps: [
      'Press start — the first question appears.',
      'Work it out in your head, then type the answer.',
      'Answer all three; the app tells you which were right.',
      'Do not use a calculator or paper.',
    ],
    durationSec: 180,
    whyItWorks:
      'Retrieving arithmetic facts under mild time pressure keeps number sense sharp.',
    citation:
      'Salthouse, 2010, Neurobiology of Aging — Selective review of cognitive aging',
  },
  {
    id: 'cognition-sudoku-6',
    pillar: 'cognition',
    difficulty: 'medium',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'sudoku',
    title: '6×6 sudoku',
    instructions: 'Solve a 6×6 grid — each row, column and box holds 1–6 once.',
    steps: [
      'Scan the givens and start with the rows that already have four or five numbers.',
      'Each row, column and 2×3 box needs 1–6 exactly once.',
      'Fill cells one at a time; the app flags any number that clashes.',
      'Press “Check” when the grid is full.',
    ],
    durationSec: 420,
    whyItWorks:
      'Bigger constraint grids load working memory while keeping the rules simple enough to hold.',
    citation:
      'Jaeggi et al., 2008, PNAS — Improving fluid intelligence with training on working memory',
  },
  {
    id: 'cognition-math-medium',
    pillar: 'cognition',
    difficulty: 'medium',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'math',
    title: 'Mental arithmetic — medium',
    instructions: 'Three two-step arithmetic questions, no paper.',
    steps: [
      'Press start to see the first question.',
      'Do the operations in order, keeping a running total in your head.',
      'Type the final answer for each of the three questions.',
      'Re-run the drill if you get fewer than two right.',
    ],
    durationSec: 240,
    whyItWorks:
      'Two-step mental arithmetic taxes working memory, not just fact retrieval.',
    citation:
      'Diamond, 2013, Annual Review of Psychology — Executive functions',
  },
  {
    id: 'cognition-memory-dual',
    pillar: 'cognition',
    difficulty: 'medium',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'memory',
    title: 'Digit span with interference',
    instructions: 'Memorise six digits, then count backwards before typing them.',
    steps: [
      'Press start and study the number.',
      'When it disappears, silently count backwards from 20 by twos.',
      'Only then type the digits you saw.',
      'Three rounds; expect a lower score than without interference — that is the point.',
    ],
    durationSec: 240,
    whyItWorks:
      'Interference separates storage from rehearsal, which is what makes a span task hard.',
    citation:
      'Baddeley, 2003, Nature Reviews Neuroscience — Working memory: looking back and looking forward',
  },
  {
    id: 'cognition-sudoku-9',
    pillar: 'cognition',
    difficulty: 'hard',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'sudoku',
    title: '9×9 sudoku',
    instructions: 'Solve a full-size sudoku grid from a single-solution puzzle.',
    steps: [
      'Start with rows, columns or boxes that are nearly complete.',
      'Use pencil marks in your head: note where each candidate can go.',
      'Never guess — if two options remain, look for a locked candidate elsewhere first.',
      'Press “Check” when every cell is filled.',
    ],
    durationSec: 600,
    whyItWorks:
      'Full sudoku requires holding several concurrent constraints and switching strategy mid-solve.',
    citation:
      'Jaeggi et al., 2008, PNAS — Improving fluid intelligence with training on working memory',
  },
  {
    id: 'cognition-countdown-7',
    pillar: 'cognition',
    difficulty: 'hard',
    domain: 'mental',
    format: 'checklist',
    title: 'Countdown by sevens',
    instructions: 'Count down from 200 by sevens, aloud, without paper.',
    steps: [
      'Say 200, then subtract seven each time: 193, 186, 179…',
      'Keep going for two minutes, out loud or in a whisper.',
      'If you lose the thread, restart from the last number you are sure of.',
      'Note where you stopped and try to get further next time.',
    ],
    durationSec: 180,
    whyItWorks:
      'Serial subtraction with a running total is a standard test of sustained attention and working memory.',
    citation:
      'Lezak, 2004, Neuropsychological Assessment, 4th edition — Serial sevens',
  },
  {
    id: 'cognition-math-hard',
    pillar: 'cognition',
    difficulty: 'hard',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'math',
    title: 'Mental arithmetic — hard',
    instructions: 'Three three-step arithmetic questions under time pressure.',
    steps: [
      'Press start and read the whole chain before calculating.',
      'Work left to right, holding the running value.',
      'Type each answer — there are no second attempts.',
      'Two out of three correct is a solid result at this level.',
    ],
    durationSec: 300,
    whyItWorks:
      'Multi-step arithmetic with a time limit loads the executive component of working memory.',
    citation:
      'Salthouse, 2010, Neurobiology of Aging — Selective review of cognitive aging',
  },
]
