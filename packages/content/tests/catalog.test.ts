// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import {
  ACTION_CATALOG,
  ACTIONS_BY_ID,
  ActionSchema,
  DOMAIN_INFO,
  PILLAR_INFO,
  PILLAR_INFO_BY_ID,
} from '../src/index'

const PILLARS = ['speed', 'strength', 'activity', 'health', 'cognition'] as const
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const

describe('action catalog', () => {
  it('contains a full library of tasks', () => {
    expect(ACTION_CATALOG.length).toBeGreaterThanOrEqual(45)
  })

  it('validates every action against the Zod schema', () => {
    for (const action of ACTION_CATALOG) {
      const result = ActionSchema.safeParse(action)
      expect(result.success, `${action.id}: ${result.error?.message ?? ''}`).toBe(true)
    }
  })

  it('uses unique ids', () => {
    const ids = ACTION_CATALOG.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ACTIONS_BY_ID.size).toBe(ids.length)
  })

  it('offers every pillar at every difficulty', () => {
    for (const pillar of PILLARS) {
      for (const difficulty of DIFFICULTIES) {
        const count = ACTION_CATALOG.filter(
          (action) => action.pillar === pillar && action.difficulty === difficulty,
        ).length
        expect(count, `${pillar}/${difficulty}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('tells the user exactly what to do in at least two steps', () => {
    for (const action of ACTION_CATALOG) {
      expect(action.steps.length, action.id).toBeGreaterThanOrEqual(2)
      for (const step of action.steps) {
        expect(step.trim().length, action.id).toBeGreaterThan(5)
      }
    }
  })

  it('declares a puzzle exactly when the format is a puzzle', () => {
    for (const action of ACTION_CATALOG) {
      if (action.format === 'puzzle') {
        expect(action.puzzle, action.id).toBeDefined()
      } else {
        expect(action.puzzle, action.id).toBeUndefined()
      }
    }
  })

  it('keeps every action between 1 second and 10 minutes', () => {
    for (const action of ACTION_CATALOG) {
      expect(action.durationSec).toBeGreaterThan(0)
      expect(action.durationSec).toBeLessThanOrEqual(600)
    }
  })

  it('covers physical, mental and mindfulness work', () => {
    const domains = new Set(ACTION_CATALOG.map((action) => action.domain))
    expect([...domains].sort()).toEqual(['mental', 'mindfulness', 'physical'])
    for (const domain of domains) {
      expect(DOMAIN_INFO[domain].label.length).toBeGreaterThan(3)
    }
  })

  it('includes calm and mindfulness tasks in the health pillar', () => {
    const mindfulness = ACTION_CATALOG.filter(
      (action) => action.pillar === 'health' && action.domain === 'mindfulness',
    )
    expect(mindfulness.length).toBeGreaterThanOrEqual(3)
  })

  it('includes solvable puzzles in the cognition pillar', () => {
    const puzzles = ACTION_CATALOG.filter(
      (action) => action.pillar === 'cognition' && action.puzzle === 'sudoku',
    )
    expect(puzzles.length).toBeGreaterThanOrEqual(3)
    expect(
      ACTION_CATALOG.filter((action) => action.pillar === 'cognition' && action.puzzle === 'math')
        .length,
    ).toBeGreaterThanOrEqual(3)
  })

  it('offers a seated or low-impact variant for every physical action', () => {
    const physical = ACTION_CATALOG.filter((action) => action.domain === 'physical')
    expect(physical.length).toBeGreaterThan(0)
    for (const action of physical) {
      expect(action.seatedVariant?.trim().length ?? 0, action.id).toBeGreaterThan(20)
    }
  })

  it('has no placeholder copy', () => {
    for (const action of ACTION_CATALOG) {
      const text = `${action.title} ${action.instructions} ${action.whyItWorks} ${action.citation}`
      expect(text.toLowerCase()).not.toContain('lorem ipsum')
      expect(action.citation.length).toBeGreaterThan(10)
    }
  })
})

describe('pillar explainers', () => {
  it('explains every pillar in plain language', () => {
    expect(PILLAR_INFO).toHaveLength(PILLARS.length)
    for (const pillar of PILLARS) {
      const info = PILLAR_INFO_BY_ID.get(pillar)
      expect(info, pillar).toBeDefined()
      expect(info?.tagline.length).toBeGreaterThan(10)
      expect(info?.description.length).toBeGreaterThan(60)
      expect(info?.examples.length).toBeGreaterThanOrEqual(3)
      expect(info?.domains.length).toBeGreaterThan(0)
    }
  })
})
