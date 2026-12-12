// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { computeStats, type PlanLike } from '../src/progress'
import {
  ACHIEVEMENT_RULES,
  ACHIEVEMENT_SLUGS,
  achievementBySlug,
  newlyUnlocked,
} from '../src/achievements'

const TODAY = '2026-12-08'

function entriesFor(days: string[], actionId = 'health-water'): PlanLike[] {
  return days.map((date) => ({ date, status: 'completed' as const, actionId }))
}

const statsFor = (days: string[], actionId?: string) =>
  computeStats(entriesFor(days, actionId), () => 'health', TODAY)

describe('achievement catalog', () => {
  it('defines a fifty-plus achievement catalog with unique slugs and copy', () => {
    expect(ACHIEVEMENT_RULES.length).toBeGreaterThanOrEqual(50)
    expect(new Set(ACHIEVEMENT_SLUGS).size).toBe(ACHIEVEMENT_RULES.length)
    for (const rule of ACHIEVEMENT_RULES) {
      expect(rule.title.length).toBeGreaterThan(3)
      expect(rule.description.length).toBeGreaterThan(10)
    }
  })

  it('finds an achievement by slug', () => {
    expect(achievementBySlug('week-streak')?.title).toBe('Seven-day forge')
    expect(achievementBySlug('nope')).toBeUndefined()
  })
})

describe('newlyUnlocked', () => {
  it('unlocks nothing on an empty history', () => {
    expect(newlyUnlocked(statsFor([]), [], [])).toEqual([])
  })

  it('unlocks the first spark after one completion', () => {
    expect(newlyUnlocked(statsFor([TODAY]), [], [])).toEqual(['first-spark'])
  })

  it('unlocks streak badges as the longest streak grows', () => {
    const days = ['2026-12-06', '2026-12-07', '2026-12-08']
    expect(newlyUnlocked(statsFor(days), [], [])).toEqual(['first-spark', 'three-day-streak'])
  })

  it('does not return achievements that are already unlocked', () => {
    expect(newlyUnlocked(statsFor([TODAY]), [], ['first-spark'])).toEqual([])
  })

  it('unlocks volume badges', () => {
    const days = Array.from(
      { length: 10 },
      (_, index) => `2026-11-${String(index + 1).padStart(2, '0')}`,
    )
    expect(newlyUnlocked(statsFor(days), [], ['first-spark'])).toContain('ten-forged')
  })

  it('unlocks assessment badges from assessment types', () => {
    expect(newlyUnlocked(statsFor([]), ['reaction', 'memory'], [])).toEqual([
      'quick-hands',
      'sharp-mind',
    ])
  })

  it('unlocks all-assessments only after every assessment type is taken', () => {
    const everyType = ['reaction', 'memory', 'grip', 'balance', 'resting-hr']
    expect(newlyUnlocked(statsFor([]), everyType, [])).toContain('all-assessments')
    expect(newlyUnlocked(statsFor([]), everyType.slice(0, 4), [])).not.toContain('all-assessments')
  })

  it('unlocks five pillars when every pillar has a completion', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']
    const ids = [
      'speed-reaction-tap',
      'strength-squat',
      'activity-walk-five',
      'health-water',
      'cognition-memory-sequence',
    ]
    const entries: PlanLike[] = days.map((date, index) => ({
      date,
      status: 'completed' as const,
      actionId: ids[index] ?? 'health-water',
    }))
    const pillarOf = (id: string) =>
      id.startsWith('speed')
        ? ('speed' as const)
        : id.startsWith('strength')
          ? ('strength' as const)
          : id.startsWith('activity')
            ? ('activity' as const)
            : id.startsWith('cognition')
              ? ('cognition' as const)
              : ('health' as const)

    const stats = computeStats(entries, pillarOf, TODAY)
    expect(newlyUnlocked(stats, [], [])).toContain('five-pillars')
  })
})
