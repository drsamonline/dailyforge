// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { ACTION_CATALOG, ACTIONS_BY_ID, type Action } from '@dailyforge/content'
import {
  adaptiveDifficulty,
  PILLARS,
  selectDailyAction,
  type Difficulty,
  type Pillar,
} from '@dailyforge/core'
import {
  ActionRepo,
  MetaRepo,
  PlanRepo,
  ProfileRepo,
  SettingRepo,
  type PlanEntry,
} from '@dailyforge/storage'

export type SelfRating = 1 | 2 | 3 | 4 | 5

export interface TodayView {
  dateISO: string
  pillar: Pillar
  action: Action | null
  completed: boolean
  selfRating?: SelfRating
  difficulty: Difficulty
}

const DAY_MS = 86_400_000

/** The last rating date already folded into the adaptive difficulty. */
const DIFFICULTY_SYNC_KEY = 'adaptive_difficulty_through'

/** Completed, rated entries oldest-first, capped to the last three. */
function recentRatedEntries(entries: readonly PlanEntry[]): PlanEntry[] {
  return entries
    .filter((entry) => entry.status === 'completed' && typeof entry.selfRating === 'number')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-3)
}

/** Local calendar date as YYYY-MM-DD (never UTC-shifted). */
export function isoDate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Rotate pillars by calendar day so every pillar comes up regularly. */
export function pillarForDate(date: Date = new Date()): Pillar {
  const days = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS,
  )
  const index = ((days % PILLARS.length) + PILLARS.length) % PILLARS.length
  return PILLARS[index] ?? 'speed'
}

export interface LoadOptions {
  date?: Date
  difficulty?: Difficulty
}

/** Salt -> deterministic action -> today's existing plan entry, if any. */
export async function loadToday(options: LoadOptions = {}): Promise<TodayView> {
  const date = options.date ?? new Date()
  const dateISO = isoDate(date)
  const pillar = pillarForDate(date)

  const profile = await new ProfileRepo().get()
  let difficulty = options.difficulty ?? profile.difficulty

  // Self-ratings tune tomorrow's level; apply each rating date only once so a
  // reload cannot walk the difficulty up or down repeatedly.
  if (!options.difficulty) {
    const rated = recentRatedEntries(await new PlanRepo().list())
    const newest = rated.at(-1)
    if (newest) {
      const settings = new SettingRepo()
      if ((await settings.get(DIFFICULTY_SYNC_KEY)) !== newest.date) {
        const adapted = adaptiveDifficulty(
          difficulty,
          rated.map((entry) => entry.selfRating ?? 3),
        )
        if (adapted !== difficulty) {
          await new ProfileRepo().update({ difficulty: adapted })
          difficulty = adapted
        }
        await settings.set(DIFFICULTY_SYNC_KEY, newest.date)
      }
    }
  }

  const salt = await new MetaRepo().getOrCreateSalt()
  await new ActionRepo().ensureCatalog()

  const selected = await selectDailyAction(salt, dateISO, pillar, difficulty, ACTION_CATALOG)
  const entry = await new PlanRepo().getToday(dateISO)
  const action = entry?.actionId ? ACTIONS_BY_ID.get(entry.actionId) ?? selected : selected

  return {
    dateISO,
    pillar,
    action: action ?? null,
    completed: entry?.status === 'completed',
    difficulty,
    ...(entry?.selfRating ? { selfRating: entry.selfRating } : {}),
  }
}

export async function completeToday(
  view: TodayView,
  selfRating: SelfRating,
): Promise<void> {
  if (!view.action) throw new Error('cannot complete a day without an action')
  await new PlanRepo().upsert({
    date: view.dateISO,
    actionId: view.action.id,
    status: 'completed',
    selfRating,
  })
}
