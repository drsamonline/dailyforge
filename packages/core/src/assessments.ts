// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Assessment scoring — pure functions, unit-tested.
 *
 * Reaction time: median of five trials, first (practice) trial discarded, as
 * AUDIT.md F-07 requires. Browser timers are ~16 ms granular and the UI says
 * so.
 */

/** Every assessment the app offers: two timed drills and three manual logs. */
export const ASSESSMENT_TYPES = [
  'reaction',
  'memory',
  'grip',
  'balance',
  'resting-hr',
] as const

export type AssessmentType = (typeof ASSESSMENT_TYPES)[number]

export const REACTION_TRIALS = 5
export const MEMORY_ROUNDS = 3
export const MEMORY_DIGITS = 6

/** Median of a numeric list (average of the two middle values when even). */
export function median(values: readonly number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[middle] ?? 0
  const lower = sorted[middle - 1] ?? 0
  const upper = sorted[middle] ?? 0
  return (lower + upper) / 2
}

/**
 * Reaction score in whole milliseconds: drop the first trial, take the median
 * of the rest. Fewer than two usable trials yields 0 (no score).
 */
export function reactionScore(trials: readonly number[]): number {
  if (trials.length < 3) return 0
  const usable = trials.slice(1).filter((trial) => Number.isFinite(trial) && trial > 0)
  if (usable.length < 2) return 0
  return Math.round(median(usable))
}

/**
 * Memory score 0-100: the share of digits recalled correctly across rounds.
 * Each answer is compared digit by digit, so a near miss still scores.
 */
export function memoryScore(expected: readonly string[], answers: readonly string[]): number {
  const rounds = Math.min(expected.length, answers.length)
  if (rounds === 0) return 0

  let correct = 0
  let total = 0
  for (let i = 0; i < rounds; i++) {
    const wanted = expected[i] ?? ''
    const given = answers[i] ?? ''
    total += wanted.length
    for (let d = 0; d < wanted.length; d++) {
      if (wanted[d] === given[d]) correct += 1
    }
  }
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

/** A random digit string, used by the memory drill. */
export function randomDigits(length = MEMORY_DIGITS): string {
  let out = ''
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10).toString()
  return out
}
