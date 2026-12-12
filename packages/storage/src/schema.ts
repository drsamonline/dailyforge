// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Dexie schema v1 — ARCHITECTURE.md §6.
 *
 * Dexie is the only persistence layer. Schema changes are additive only:
 * bump `CURRENT_SCHEMA_VERSION` and add a `this.version(n).stores({...})`.
 */
import Dexie, { type Table } from 'dexie'
import type { Action } from '@dailyforge/content'
import type { AssessmentType } from '@dailyforge/core'

export const CURRENT_SCHEMA_VERSION = 1
export const APP_VERSION = '0.1.0'
export const DB_NAME = 'dailyforge'

export interface Meta {
  key: string
  schema_version: number
  app_version: string
  /** Used by the `salt` row: the 16-byte daily-seed salt, as hex. */
  value?: string
}

export interface Profile {
  id: string
  name: string
  theme: 'dark' | 'light' | 'high-contrast'
  goals: string[]
  /** False until the onboarding flow is completed. */
  onboarded: boolean
  /** Preferred starting difficulty for the daily action. */
  difficulty: 'easy' | 'medium' | 'hard'
  createdAt: number
  updatedAt: number
}

export interface PlanEntry {
  id: string
  date: string // YYYY-MM-DD
  actionId: string
  status: 'pending' | 'completed' | 'skipped' | 'swapped'
  /** Self-rating of the completed action: 1 (too hard) .. 5 (too easy). */
  selfRating?: 1 | 2 | 3 | 4 | 5
  swapCount?: number
}

export interface Assessment {
  id: string
  type: AssessmentType
  score: number
  takenAt: number
}

export interface Achievement {
  id: string
  slug: string
  unlockedAt: number
}

export interface Setting {
  key: string
  value: string
}

/** The catalog row type is the content package's Action. */
export type ActionRow = Action

export class DB extends Dexie {
  meta!: Table<Meta, string>
  profile!: Table<Profile, string>
  actions!: Table<ActionRow, string>
  plan!: Table<PlanEntry, string>
  assessments!: Table<Assessment, string>
  achievements!: Table<Achievement, string>
  settings!: Table<Setting, string>

  constructor(name: string = DB_NAME) {
    super(name)
    this.version(CURRENT_SCHEMA_VERSION).stores({
      meta: 'key',
      profile: 'id',
      actions: 'id, pillar, difficulty, [pillar+difficulty]',
      plan: 'id, date, actionId, status, [date+status]',
      assessments: 'id, type, takenAt',
      achievements: 'id, slug, unlockedAt',
      settings: 'key',
    })
  }
}

/** The single app-wide database instance. */
export const db = new DB()
