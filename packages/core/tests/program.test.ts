// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { buildProgram, PROGRAM_DAYS } from '../src/program'

describe('buildProgram', () => {
  it('starts on day 1 with the rest upcoming', () => {
    const view = buildProgram('2026-12-01', '2026-12-01', [])
    expect(view.days).toHaveLength(PROGRAM_DAYS)
    expect(view.days).toHaveLength(30)
    expect(view.currentDay).toBe(1)
    expect(view.started).toBe(true)
    expect(view.finished).toBe(false)
    expect(view.completedDays).toBe(0)
    expect(view.days[0]).toEqual({ index: 1, date: '2026-12-01', status: 'today' })
    expect(view.days[1]).toEqual({ index: 2, date: '2026-12-02', status: 'upcoming' })
    expect(view.days[29]?.date).toBe('2026-12-30')
  })

  it('marks completed, missed and today correctly', () => {
    const view = buildProgram('2026-12-01', '2026-12-03', [
      '2026-12-01',
      '2026-12-03',
    ])
    expect(view.currentDay).toBe(3)
    expect(view.completedDays).toBe(2)
    expect(view.days[0]?.status).toBe('completed')
    expect(view.days[1]?.status).toBe('missed')
    // A completion on today wins over the plain "today" marker.
    expect(view.days[2]?.status).toBe('completed')
    expect(view.days[3]?.status).toBe('upcoming')
  })

  it('reports a not-yet-started program', () => {
    const view = buildProgram('2026-12-10', '2026-12-01', [])
    expect(view.started).toBe(false)
    expect(view.currentDay).toBe(0)
    expect(view.days.every((day) => day.status === 'upcoming')).toBe(true)
  })

  it('finishes after the thirtieth day', () => {
    const view = buildProgram('2026-11-01', '2026-12-05', [])
    expect(view.finished).toBe(true)
    expect(view.currentDay).toBe(30)
    expect(view.days[0]?.status).toBe('missed')
    expect(view.days[29]?.status).toBe('missed')
  })

  it('ignores completions outside the window', () => {
    const view = buildProgram('2026-12-01', '2026-12-02', ['2026-12-31'])
    expect(view.completedDays).toBe(0)
  })
})
