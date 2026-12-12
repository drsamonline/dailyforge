// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Progress maths — streaks, momentum, ranks (pure, deterministic, testable).
 * No DOM, no database: callers pass in plan entries.
 */
import type { Pillar } from './seed'
import { PILLARS } from './seed'

export type PlanStatus = 'pending' | 'completed' | 'skipped' | 'swapped'

export interface PlanLike {
  date: string
  status: PlanStatus
  actionId: string
  selfRating?: number
}

export interface ProgressStats {
  /** Every date with a completed action, ascending and unique. */
  completedDates: string[]
  completedDays: number
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  ratedCount: number
  pillarCounts: Record<Pillar, number>
  lastCompletedDate: string | null
}

const DAY_MS = 86_400_000

/** Parse `YYYY-MM-DD` as a UTC midnight timestamp (timezone-proof). */
export function toUtcDay(iso: string): number {
  const [year, month, day] = iso.split('-').map((part) => Number.parseInt(part, 10))
  return Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1)
}

/** Shift a `YYYY-MM-DD` date by whole days. */
export function shiftDate(iso: string, days: number): string {
  const next = new Date(toUtcDay(iso) + days * DAY_MS)
  return next.toISOString().slice(0, 10)
}

function emptyPillarCounts(): Record<Pillar, number> {
  return { speed: 0, strength: 0, activity: 0, health: 0, cognition: 0 }
}

/**
 * Current streak counts back from today (or yesterday, so a streak is not
 * broken before the day is over). Longest streak is the best run ever.
 */
export function streaks(
  dates: readonly string[],
  todayISO: string,
): { current: number; longest: number } {
  const days = [...new Set(dates)].sort()
  let longest = 0
  let run = 0
  let previous: number | null = null

  for (const day of days) {
    const stamp = toUtcDay(day)
    run = previous !== null && stamp - previous === DAY_MS ? run + 1 : 1
    previous = stamp
    longest = Math.max(longest, run)
  }

  const completed = new Set(days)
  let cursor = todayISO
  if (!completed.has(cursor)) {
    cursor = shiftDate(todayISO, -1)
    if (!completed.has(cursor)) return { current: 0, longest }
  }

  let current = 0
  while (completed.has(cursor)) {
    current += 1
    cursor = shiftDate(cursor, -1)
  }
  return { current, longest }
}

export function computeStats(
  entries: readonly PlanLike[],
  pillarOf: (actionId: string) => Pillar | undefined,
  todayISO: string,
): ProgressStats {
  const completed = entries.filter((entry) => entry.status === 'completed')
  const completedDates = [...new Set(completed.map((entry) => entry.date))].sort()
  const pillarCounts = emptyPillarCounts()

  for (const entry of completed) {
    const pillar = pillarOf(entry.actionId)
    if (pillar) pillarCounts[pillar] += 1
  }

  const { current, longest } = streaks(completedDates, todayISO)

  return {
    completedDates,
    completedDays: completedDates.length,
    currentStreak: current,
    longestStreak: longest,
    totalCompletions: completed.length,
    ratedCount: completed.filter((entry) => typeof entry.selfRating === 'number').length,
    pillarCounts,
    lastCompletedDate: completedDates.at(-1) ?? null,
  }
}

/** How many pillars have at least one completion (0-5). */
export function pillarsCovered(stats: ProgressStats): number {
  return PILLARS.filter((pillar) => stats.pillarCounts[pillar] > 0).length
}

/**
 * Momentum 0-100: consistency now (streak), volume this week, and balance
 * across the five pillars. Shown to the user as their own number.
 */
export function momentum(stats: ProgressStats, todayISO: string): number {
  const streakScore = Math.min(stats.currentStreak, 7) / 7 // 0..1
  const weekStart = shiftDate(todayISO, -6)
  const thisWeek = stats.completedDates.filter((date) => date >= weekStart && date <= todayISO)
  const weekScore = Math.min(thisWeek.length, 7) / 7
  const balanceScore = pillarsCovered(stats) / PILLARS.length

  return Math.round((streakScore * 0.5 + weekScore * 0.35 + balanceScore * 0.15) * 100)
}

/** Lifetime forge points, used for ranks. */
export function forgePoints(stats: ProgressStats): number {
  return stats.totalCompletions * 10 + stats.longestStreak * 10 + pillarsCovered(stats) * 15
}

export type Rank = 'Iron' | 'Bronze' | 'Steel' | 'Titanium' | 'Obsidian' | 'Mythril'

export const RANKS: ReadonlyArray<{ name: Rank; at: number }> = [
  { name: 'Iron', at: 0 },
  { name: 'Bronze', at: 100 },
  { name: 'Steel', at: 250 },
  { name: 'Titanium', at: 450 },
  { name: 'Obsidian', at: 700 },
  { name: 'Mythril', at: 1000 },
]

export interface RankInfo {
  name: Rank
  points: number
  next: { name: Rank; at: number } | null
  /** 0..1 progress towards the next rank (1 at the top rank). */
  progress: number
}

export function rankFor(points: number): RankInfo {
  let index = 0
  for (let i = 0; i < RANKS.length; i++) {
    const rank = RANKS[i]
    if (rank && points >= rank.at) index = i
  }
  const current = RANKS[index] ?? { name: 'Iron', at: 0 }
  const next = RANKS[index + 1] ?? null
  const progress = next
    ? Math.min(1, Math.max(0, (points - current.at) / (next.at - current.at)))
    : 1

  return { name: current.name, points, next: next ? { name: next.name, at: next.at } : null, progress }
}
