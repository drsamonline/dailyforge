// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Repositories for every table. Referential integrity lives here (Dexie has
 * no foreign keys): a plan entry always points at a catalog action.
 */
import { ACTION_CATALOG, ACTIONS_BY_ID } from '@dailyforge/content'
import { fromHex, toHex, type Difficulty, type Pillar } from '@dailyforge/core'
import {
  APP_VERSION,
  CURRENT_SCHEMA_VERSION,
  db as defaultDb,
  type Assessment,
  type DB,
  type Meta,
  type PlanEntry,
  type Profile,
  type Setting,
} from './schema'

const SALT_KEY = 'salt'

export class MetaRepo {
  constructor(private readonly database: DB = defaultDb) {}

  async read(key: string): Promise<Meta | undefined> {
    return this.database.meta.get(key)
  }

  /**
   * The daily-seed salt: 16 random bytes generated once, stored as hex, and
   * included in every export (losing it changes future daily actions).
   */
  async getOrCreateSalt(): Promise<Uint8Array> {
    const existing = await this.database.meta.get(SALT_KEY)
    if (existing?.value) return fromHex(existing.value)

    const salt = crypto.getRandomValues(new Uint8Array(16))
    await this.database.meta.put({
      key: SALT_KEY,
      schema_version: CURRENT_SCHEMA_VERSION,
      app_version: APP_VERSION,
      value: toHex(salt),
    })
    return salt
  }

  async getSchemaVersion(): Promise<number> {
    const meta = await this.database.meta.get('schema')
    return meta?.schema_version ?? 0
  }

  async setSchemaVersion(version: number): Promise<void> {
    await this.database.meta.put({
      key: 'schema',
      schema_version: version,
      app_version: APP_VERSION,
    })
  }

  async getAppVersion(): Promise<string> {
    const meta = await this.database.meta.get('schema')
    return meta?.app_version ?? '0.0.0'
  }
}

export class ActionRepo {
  constructor(private readonly database: DB = defaultDb) {}

  /**
   * Keep the actions table in step with the bundled catalog. The catalog grows
   * with app versions, so this upserts every launch (45 rows is nothing) rather
   * than seeding only once.
   */
  async ensureCatalog(catalog = ACTION_CATALOG): Promise<number> {
    const count = await this.database.actions.count()
    if (count !== catalog.length) await this.database.actions.bulkPut([...catalog])
    return catalog.length
  }

  async list(pillar?: Pillar, difficulty?: Difficulty) {
    if (pillar && difficulty) {
      return this.database.actions
        .where('[pillar+difficulty]')
        .equals([pillar, difficulty])
        .toArray()
    }
    if (pillar) return this.database.actions.where('pillar').equals(pillar).toArray()
    if (difficulty) return this.database.actions.where('difficulty').equals(difficulty).toArray()
    return this.database.actions.toArray()
  }

  async get(id: string) {
    return this.database.actions.get(id)
  }
}

export class PlanRepo {
  constructor(private readonly database: DB = defaultDb) {}

  async getToday(date: string): Promise<PlanEntry | undefined> {
    return this.database.plan.where('date').equals(date).first()
  }

  async list(status?: PlanEntry['status']) {
    if (status) return this.database.plan.where('status').equals(status).toArray()
    return this.database.plan.orderBy('date').reverse().toArray()
  }

  /** Create or update today's entry. The action must exist in the catalog. */
  async upsert(entry: Partial<PlanEntry> & { date: string }): Promise<string> {
    if (entry.actionId && !ACTIONS_BY_ID.has(entry.actionId)) {
      throw new Error(`unknown action id: ${entry.actionId}`)
    }
    const existing = await this.getToday(entry.date)
    if (existing) {
      await this.database.plan.update(existing.id, entry)
      return existing.id
    }
    const id = entry.date
    await this.database.plan.add({
      id,
      date: entry.date,
      actionId: entry.actionId ?? '',
      status: entry.status ?? 'pending',
      ...(entry.selfRating !== undefined ? { selfRating: entry.selfRating } : {}),
      ...(entry.swapCount !== undefined ? { swapCount: entry.swapCount } : {}),
    })
    return id
  }

  async clear(): Promise<void> {
    await this.database.plan.clear()
  }
}

export class AssessmentRepo {
  constructor(private readonly database: DB = defaultDb) {}

  async create(assessment: Omit<Assessment, 'id'> & { id?: string }): Promise<string> {
    const id = assessment.id ?? crypto.randomUUID()
    await this.database.assessments.add({ ...assessment, id })
    return id
  }

  async getByType(type: Assessment['type']) {
    return this.database.assessments.where('type').equals(type).toArray()
  }

  async listAll() {
    return this.database.assessments.orderBy('takenAt').reverse().toArray()
  }

  async latestByType(type: Assessment['type']) {
    const rows = await this.getByType(type)
    return rows.sort((a, b) => b.takenAt - a.takenAt)[0]
  }

  async clear(): Promise<void> {
    await this.database.assessments.clear()
  }
}

export class AchievementRepo {
  constructor(private readonly database: DB = defaultDb) {}

  /** Idempotent unlock: repeat unlocks return the existing id. */
  async unlock(achievement: { slug: string; unlockedAt?: number }): Promise<string> {
    const existing = await this.database.achievements.where('slug').equals(achievement.slug).first()
    if (existing) return existing.id
    const id = crypto.randomUUID()
    await this.database.achievements.add({
      id,
      slug: achievement.slug,
      unlockedAt: achievement.unlockedAt ?? Date.now(),
    })
    return id
  }

  async getBySlug(slug: string) {
    return this.database.achievements.where('slug').equals(slug).first()
  }

  async listAll() {
    return this.database.achievements.toArray()
  }

  async clear(): Promise<void> {
    await this.database.achievements.clear()
  }
}

export class ProfileRepo {
  constructor(private readonly database: DB = defaultDb) {}

  /** Return the single local profile, creating it on first run. */
  async get(): Promise<Profile> {
    const existing = await this.database.profile.get('default')
    if (existing) return existing
    const now = Date.now()
    const profile: Profile = {
      id: 'default',
      name: 'You',
      theme: 'dark',
      goals: [],
      onboarded: false,
      difficulty: 'medium',
      createdAt: now,
      updatedAt: now,
    }
    await this.database.profile.put(profile)
    return profile
  }

  async update(updates: Partial<Omit<Profile, 'id' | 'createdAt'>>): Promise<Profile> {
    const current = await this.get()
    const next: Profile = { ...current, ...updates, id: current.id, updatedAt: Date.now() }
    await this.database.profile.put(next)
    return next
  }
}

export class SettingRepo {
  constructor(private readonly database: DB = defaultDb) {}

  async get(key: string): Promise<string | undefined> {
    const row = await this.database.settings.get(key)
    return row?.value
  }

  async set(key: string, value: string): Promise<void> {
    const row: Setting = { key, value }
    await this.database.settings.put(row)
  }

  async getAll(): Promise<Setting[]> {
    return this.database.settings.toArray()
  }

  async clear(): Promise<void> {
    await this.database.settings.clear()
  }
}
