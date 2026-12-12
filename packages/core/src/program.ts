// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * The 30-day program: day 1 is the day the profile was created; each day is
 * completed, missed, today or upcoming. Pure so the view is deterministic and
 * testable; the caller supplies the profile start date and completed dates.
 */
import { shiftDate, toUtcDay } from './progress'

export const PROGRAM_DAYS = 30

const DAY_MS = 86_400_000

export type ProgramDayStatus = 'completed' | 'missed' | 'today' | 'upcoming'

export interface ProgramDay {
  /** 1-based day number within the program. */
  index: number
  date: string
  status: ProgramDayStatus
}

export interface ProgramView {
  days: ProgramDay[]
  /** Days with a completion inside the window. */
  completedDays: number
  /** 1..30 inside the window, 0 before it starts. */
  currentDay: number
  started: boolean
  finished: boolean
}

function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((toUtcDay(toISO) - toUtcDay(fromISO)) / DAY_MS)
}

export function buildProgram(
  startISO: string,
  todayISO: string,
  completedDates: readonly string[],
): ProgramView {
  const completed = new Set(completedDates)
  const offset = daysBetween(startISO, todayISO)

  const days: ProgramDay[] = Array.from({ length: PROGRAM_DAYS }, (_, position) => {
    const date = shiftDate(startISO, position)
    const status: ProgramDayStatus = completed.has(date)
      ? 'completed'
      : position < offset
        ? 'missed'
        : position === offset
          ? 'today'
          : 'upcoming'
    return { index: position + 1, date, status }
  })

  return {
    days,
    completedDays: days.filter((day) => day.status === 'completed').length,
    currentDay: offset < 0 ? 0 : Math.min(PROGRAM_DAYS, offset + 1),
    started: offset >= 0,
    finished: offset >= PROGRAM_DAYS,
  }
}
