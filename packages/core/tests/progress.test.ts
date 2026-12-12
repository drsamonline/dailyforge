// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import {
  computeStats,
  forgePoints,
  momentum,
  pillarsCovered,
  rankFor,
  shiftDate,
  streaks,
  toUtcDay,
  type PlanLike,
} from '../src/progress'

const TODAY = '2026-12-08'

const entries: PlanLike[] = [
  { date: '2026-12-01', status: 'completed', actionId: 'speed-reaction-tap', selfRating: 3 },
  { date: '2026-12-02', status: 'completed', actionId: 'health-water' },
  { date: '2026-12-03', status: 'skipped', actionId: 'activity-walk-five' },
  { date: '2026-12-07', status: 'completed', actionId: 'strength-squat', selfRating: 4 },
  { date: '2026-12-08', status: 'completed', actionId: 'cognition-memory-sequence' },
]

const pillarOf = (actionId: string) => {
  if (actionId.startsWith('speed')) return 'speed' as const
  if (actionId.startsWith('health')) return 'health' as const
  if (actionId.startsWith('strength')) return 'strength' as const
  if (actionId.startsWith('cognition')) return 'cognition' as const
  return 'activity' as const
}

describe('date helpers', () => {
  it('parses dates as UTC midnights', () => {
    expect(toUtcDay('2026-12-08')).toBe(Date.UTC(2026, 11, 8))
  })

  it('shifts across month and year boundaries', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('streaks', () => {
  it('counts a run ending today', () => {
    expect(streaks(['2026-12-06', '2026-12-07', '2026-12-08'], TODAY).current).toBe(3)
  })

  it('keeps a streak alive when today is not done yet', () => {
    expect(streaks(['2026-12-06', '2026-12-07'], TODAY).current).toBe(2)
  })

  it('breaks a streak after a missed day', () => {
    expect(streaks(['2026-12-01', '2026-12-02'], TODAY).current).toBe(0)
  })

  it('reports the longest run', () => {
    const dates = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-12-08']
    expect(streaks(dates, TODAY).longest).toBe(3)
  })

  it('ignores duplicate dates', () => {
    expect(streaks(['2026-12-08', '2026-12-08'], TODAY).current).toBe(1)
  })
})

describe('computeStats', () => {
  const stats = computeStats(entries, pillarOf, TODAY)

  it('counts only completed entries', () => {
    expect(stats.totalCompletions).toBe(4)
    expect(stats.completedDays).toBe(4)
    expect(stats.completedDates).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-07',
      '2026-12-08',
    ])
  })

  it('counts per pillar', () => {
    expect(stats.pillarCounts.speed).toBe(1)
    expect(stats.pillarCounts.health).toBe(1)
    expect(stats.pillarCounts.activity).toBe(0)
    expect(pillarsCovered(stats)).toBe(4)
  })

  it('counts ratings and the last completed date', () => {
    expect(stats.ratedCount).toBe(2)
    expect(stats.lastCompletedDate).toBe('2026-12-08')
    expect(stats.currentStreak).toBe(2)
  })

  it('handles an empty history', () => {
    const empty = computeStats([], pillarOf, TODAY)
    expect(empty.totalCompletions).toBe(0)
    expect(empty.currentStreak).toBe(0)
    expect(momentum(empty, TODAY)).toBe(0)
    expect(forgePoints(empty)).toBe(0)
  })
})

describe('momentum', () => {
  it('stays within 0-100', () => {
    const stats = computeStats(entries, pillarOf, TODAY)
    const value = momentum(stats, TODAY)
    expect(value).toBeGreaterThanOrEqual(0)
    expect(value).toBeLessThanOrEqual(100)
  })

  it('reaches 100 for a balanced seven-day run', () => {
    const dates = Array.from({ length: 7 }, (_, index) => shiftDate(TODAY, -index))
    const perfect: PlanLike[] = [
      ...dates.map((date, index) => ({
        date,
        status: 'completed' as const,
        actionId: ['speed-reaction-tap', 'strength-squat', 'activity-walk-five', 'health-water', 'cognition-memory-sequence'][index % 5] ?? 'speed-reaction-tap',
      })),
    ]
    expect(momentum(computeStats(perfect, pillarOf, TODAY), TODAY)).toBe(100)
  })
})

describe('ranks', () => {
  it('maps points onto the six ranks', () => {
    expect(rankFor(0).name).toBe('Iron')
    expect(rankFor(99).name).toBe('Iron')
    expect(rankFor(100).name).toBe('Bronze')
    expect(rankFor(250).name).toBe('Steel')
    expect(rankFor(450).name).toBe('Titanium')
    expect(rankFor(700).name).toBe('Obsidian')
    expect(rankFor(1000).name).toBe('Mythril')
  })

  it('reports progress towards the next rank', () => {
    expect(rankFor(50).progress).toBeCloseTo(0.5)
    expect(rankFor(2000).next).toBeNull()
    expect(rankFor(2000).progress).toBe(1)
  })
})
