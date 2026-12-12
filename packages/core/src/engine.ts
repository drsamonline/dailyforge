// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Daily action selection — pure domain logic, no DOM and no database.
 * The caller supplies the action pool (packages/content) and persists the
 * result (packages/storage), which keeps this module trivially testable.
 */
import { dailySeed, type Pillar } from './seed'

export type Difficulty = 'easy' | 'medium' | 'hard'

/** The minimum shape needed to pick an action. */
export interface ActionLike {
  id: string
  pillar: Pillar
  difficulty: Difficulty
}

/** Preferred difficulty, then progressively less preferred fallbacks. */
export const DIFFICULTY_FALLBACK_ORDER: Readonly<
  Record<Difficulty, readonly Difficulty[]>
> = {
  easy: ['easy', 'medium', 'hard'],
  medium: ['medium', 'easy', 'hard'],
  hard: ['hard', 'medium', 'easy'],
}

const DIFFICULTY_ORDER: readonly Difficulty[] = ['easy', 'medium', 'hard']

/** Move one step up (+1) or down (-1), clamped to the ends of the scale. */
export function stepDifficulty(current: Difficulty, direction: 1 | -1): Difficulty {
  const index = DIFFICULTY_ORDER.indexOf(current)
  const next = Math.min(DIFFICULTY_ORDER.length - 1, Math.max(0, index + direction))
  return DIFFICULTY_ORDER[next] ?? current
}

/**
 * Adapt tomorrow's difficulty from the most recent self-ratings
 * (1 = far too hard … 5 = far too easy).
 *
 * Three consecutive "too easy" ratings step the level up; two consecutive
 * "too hard" ratings step it down. Anything mixed leaves it unchanged, so a
 * single outlier never moves the level (PLAN §8: risk-finding, not precise
 * forecasting).
 */
export function adaptiveDifficulty(
  current: Difficulty,
  recentRatings: readonly number[],
): Difficulty {
  const recent = recentRatings.slice(-3)
  if (recent.length >= 3 && recent.every((rating) => rating >= 4)) {
    return stepDifficulty(current, 1)
  }
  if (recent.length >= 2 && recent.slice(-2).every((rating) => rating <= 2)) {
    return stepDifficulty(current, -1)
  }
  return current
}

/**
 * Candidates for the requested difficulty, widening only as far as needed.
 * Returns an empty array when the pool has nothing for this pillar.
 */
export function pickForDifficulty<T extends ActionLike>(
  pool: readonly T[],
  difficulty: Difficulty,
): T[] {
  for (const level of DIFFICULTY_FALLBACK_ORDER[difficulty]) {
    const candidates = pool.filter((action) => action.difficulty === level)
    if (candidates.length > 0) return candidates
  }
  return []
}

/**
 * Deterministic daily action: same (salt, date, pillar, difficulty) and same
 * pool always select the same action.
 */
export async function selectDailyAction<T extends ActionLike>(
  salt: Uint8Array,
  dateISO: string,
  pillar: Pillar,
  difficulty: Difficulty,
  pool: readonly T[],
): Promise<T | null> {
  const forPillar = pool.filter((action) => action.pillar === pillar)
  const candidates = pickForDifficulty(forPillar, difficulty)
  if (candidates.length === 0) return null

  const rng = await dailySeed(salt, dateISO, pillar)
  const index = Math.floor(rng() * candidates.length)
  return candidates[index] ?? null
}
