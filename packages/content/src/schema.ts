// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { z } from 'zod'

export const PillarSchema = z.enum([
  'speed',
  'strength',
  'activity',
  'health',
  'cognition',
])

export const DifficultySchema = z.enum(['easy', 'medium', 'hard'])

/**
 * What kind of work the task is: physical effort, mental effort, or
 * mindfulness/rest. Shown as a badge so the day's shape is obvious.
 */
export const DomainSchema = z.enum(['physical', 'mental', 'mindfulness'])

/**
 * How the task is carried out in the app:
 * - `timer`     countdown the user runs (a drill, a walk, a meditation)
 * - `checklist` a short list of reps/rounds the user ticks off
 * - `puzzle`    a playable item the app generates and checks (sudoku, maths)
 */
export const FormatSchema = z.enum(['timer', 'checklist', 'puzzle'])

/** Playable puzzle kinds. `reaction` and `memory` reuse the drill components. */
export const PuzzleSchema = z.enum(['sudoku', 'math', 'reaction', 'memory'])

/** A single catalog action. Every string is real copy — no placeholders. */
export const ActionSchema = z.object({
  id: z.string().min(1),
  pillar: PillarSchema,
  difficulty: DifficultySchema,
  domain: DomainSchema,
  format: FormatSchema,
  /** Present exactly when `format` is `puzzle`. */
  puzzle: PuzzleSchema.optional(),
  title: z.string().min(1),
  /** One sentence: what you are about to do. */
  instructions: z.string().min(1),
  /** The concrete work, in order. This is the "what to do" list. */
  steps: z.array(z.string().min(1)).min(2).max(6),
  /** Target duration in seconds; never more than 10 minutes (600 s). */
  durationSec: z.number().int().positive().max(600),
  /** One-line explanation shown under "Why it works". */
  whyItWorks: z.string().min(1),
  citation: z.string().min(1),
  /** Low-impact / seated alternative shown for accessibility. */
  seatedVariant: z.string().min(1).optional(),
})

export type Action = z.infer<typeof ActionSchema>
export type ContentPillar = z.infer<typeof PillarSchema>
export type ContentDifficulty = z.infer<typeof DifficultySchema>
export type Domain = z.infer<typeof DomainSchema>
export type TaskFormat = z.infer<typeof FormatSchema>
export type PuzzleKind = z.infer<typeof PuzzleSchema>
