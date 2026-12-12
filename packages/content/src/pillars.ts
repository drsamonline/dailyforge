// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * What each pillar actually means, in the user's words.
 *
 * The Today screen used to show a bare tag ("Speed") with no explanation, which
 * left people asking what the category was and what they were meant to do.
 */
import type { ContentPillar, Domain } from './schema'

export interface PillarInfo {
  id: ContentPillar
  name: string
  /** One-line answer to "what is this?". */
  tagline: string
  /** Two sentences of plain explanation. */
  description: string
  /** The kinds of work this pillar contains. */
  domains: readonly Domain[]
  /** Concrete examples of what a day in this pillar looks like. */
  examples: readonly string[]
}

export const PILLAR_INFO: readonly PillarInfo[] = [
  {
    id: 'speed',
    name: 'Speed',
    tagline: 'How quickly you react and move.',
    description:
      'Speed work is about reaction time and fast, controlled movement — not endurance. ' +
      'You will tap targets, sprint short distances and do short bursts of fast feet.',
    domains: ['physical', 'mental'],
    examples: [
      'Tap a target the moment it lights up',
      'Sprint 10 metres, walk back, repeat',
      'Fast feet or finger-tapping bursts',
    ],
  },
  {
    id: 'strength',
    name: 'Strength',
    tagline: 'How much force you can produce.',
    description:
      'Strength work is a few controlled repetitions of a movement that loads your muscles — ' +
      'pushing, squatting, hinging, carrying. Every task has an easier version and a seated option.',
    domains: ['physical'],
    examples: [
      'Wall or floor push-ups',
      'Sit-to-stand or squats',
      'A short plank or glute bridge hold',
    ],
  },
  {
    id: 'activity',
    name: 'Activity',
    tagline: 'How much you move across the day.',
    description:
      'Activity work raises your heart rate and keeps you moving: walking, stairs, marching, ' +
      'mobility. It is the easiest pillar to fit into a lunch break, indoors or out.',
    domains: ['physical'],
    examples: [
      'A brisk 10-minute walk',
      'Stair intervals',
      'A short mobility flow',
    ],
  },
  {
    id: 'health',
    name: 'Health',
    tagline: 'Sleep, breathing, recovery and calm.',
    description:
      'Health work is the recovery side: breathing drills, short meditations, wind-down routines ' +
      'and hydration. Most of this pillar is mindfulness, not effort — sitting still is the task.',
    domains: ['mindfulness', 'physical'],
    examples: [
      'A five-minute guided body scan',
      'Box breathing or 4-7-8 breathing',
      'A screen-free wind-down routine',
    ],
  },
  {
    id: 'cognition',
    name: 'Cognition',
    tagline: 'Memory, attention and problem solving.',
    description:
      'Cognition work is mental: puzzles you actually solve in the app (sudoku, mental maths), ' +
      'memory drills, and attention tasks. Nothing here needs equipment.',
    domains: ['mental'],
    examples: [
      'Solve a 4×4, 6×6 or 9×9 sudoku',
      'Recall a growing string of digits',
      'Mental arithmetic chains',
    ],
  },
]

export const PILLAR_INFO_BY_ID = new Map<ContentPillar, PillarInfo>(
  PILLAR_INFO.map((pillar) => [pillar.id, pillar]),
)

export const DOMAIN_INFO: Readonly<
  Record<Domain, { label: string; description: string }>
> = {
  physical: {
    label: 'Physical',
    description: 'Move your body — effort, balance or speed.',
  },
  mental: {
    label: 'Mental',
    description: 'Use your head — memory, attention, problem solving.',
  },
  mindfulness: {
    label: 'Mindfulness',
    description: 'Sit still and pay attention — breathing, calm, recovery.',
  },
}

export const FORMAT_LABEL = {
  timer: 'Timed',
  checklist: 'Step by step',
  puzzle: 'Puzzle',
} as const
