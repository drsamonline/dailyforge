// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import {
  adaptiveDifficulty,
  pickForDifficulty,
  selectDailyAction,
  stepDifficulty,
  type ActionLike,
} from '../src/engine'

const SALT = new Uint8Array(16).fill(7)

const POOL: readonly ActionLike[] = [
  { id: 'speed-easy-1', pillar: 'speed', difficulty: 'easy' },
  { id: 'speed-hard-1', pillar: 'speed', difficulty: 'hard' },
  { id: 'health-easy-1', pillar: 'health', difficulty: 'easy' },
  { id: 'health-easy-2', pillar: 'health', difficulty: 'easy' },
]

describe('pickForDifficulty', () => {
  it('returns only the requested difficulty when it has candidates', () => {
    expect(pickForDifficulty(POOL, 'easy').every((a) => a.difficulty === 'easy')).toBe(true)
  })

  it('falls back to the nearest available difficulty', () => {
    const speedPool = POOL.filter((a) => a.pillar === 'speed')
    // medium has no candidates, so it widens to easy before hard.
    expect(pickForDifficulty(speedPool, 'medium')).toEqual([POOL[0]])
    expect(pickForDifficulty(speedPool, 'hard')).toEqual([POOL[1]])
  })

  it('returns an empty list for an empty pool', () => {
    expect(pickForDifficulty([], 'medium')).toEqual([])
  })
})

describe('selectDailyAction', () => {
  it('is deterministic for the same inputs', async () => {
    const first = await selectDailyAction(SALT, '2026-12-08', 'health', 'easy', POOL)
    const second = await selectDailyAction(SALT, '2026-12-08', 'health', 'easy', POOL)
    expect(first?.id).toBe(second?.id)
    expect(first).not.toBeNull()
  })

  it('only selects actions from the requested pillar', async () => {
    for (const date of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) {
      const action = await selectDailyAction(SALT, date, 'health', 'easy', POOL)
      expect(action?.pillar).toBe('health')
    }
  })

  it('varies with the date', async () => {
    const picked = new Set<string>()
    for (let day = 1; day <= 20; day++) {
      const date = `2026-12-${String(day).padStart(2, '0')}`
      const action = await selectDailyAction(SALT, date, 'health', 'easy', POOL)
      if (action) picked.add(action.id)
    }
    expect(picked.size).toBeGreaterThan(1)
  })

  it('returns null when the pillar has no actions', async () => {
    expect(await selectDailyAction(SALT, '2026-12-08', 'cognition', 'easy', POOL)).toBeNull()
  })
})

describe('stepDifficulty', () => {
  it('moves one level at a time', () => {
    expect(stepDifficulty('easy', 1)).toBe('medium')
    expect(stepDifficulty('medium', 1)).toBe('hard')
    expect(stepDifficulty('hard', -1)).toBe('medium')
  })

  it('clamps at the ends of the scale', () => {
    expect(stepDifficulty('hard', 1)).toBe('hard')
    expect(stepDifficulty('easy', -1)).toBe('easy')
  })
})

describe('adaptiveDifficulty', () => {
  it('keeps the level without enough history', () => {
    expect(adaptiveDifficulty('medium', [])).toBe('medium')
    expect(adaptiveDifficulty('medium', [5, 5])).toBe('medium')
  })

  it('steps up after three consecutive “too easy” ratings', () => {
    expect(adaptiveDifficulty('easy', [4, 4, 4])).toBe('medium')
    expect(adaptiveDifficulty('medium', [3, 5, 5, 5])).toBe('hard')
  })

  it('steps down after two consecutive “too hard” ratings', () => {
    expect(adaptiveDifficulty('hard', [1, 2])).toBe('medium')
    expect(adaptiveDifficulty('medium', [4, 2, 2])).toBe('easy')
  })

  it('ignores a single outlier', () => {
    expect(adaptiveDifficulty('medium', [5, 3, 3])).toBe('medium')
    expect(adaptiveDifficulty('medium', [1, 3, 3])).toBe('medium')
  })

  it('clamps at the top and bottom', () => {
    expect(adaptiveDifficulty('hard', [5, 5, 5])).toBe('hard')
    expect(adaptiveDifficulty('easy', [1, 1, 1])).toBe('easy')
  })
})
