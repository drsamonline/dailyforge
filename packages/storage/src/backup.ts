// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Encrypted export / import — ARCHITECTURE.md §7.
 *
 * Export: every table -> JSON payload -> Argon2id + AES-256-GCM envelope.
 * Import: 50 MB cap -> envelope -> decrypt -> payload schema -> replace all
 *         rows inside one Dexie transaction, rolling back on any error.
 */
import { ActionSchema } from '@dailyforge/content'
import { ASSESSMENT_TYPES } from '@dailyforge/core'
import { decryptJson, encryptJson } from '@dailyforge/crypto'
import { z } from 'zod'
import { APP_VERSION, CURRENT_SCHEMA_VERSION, db as defaultDb, type DB } from './schema'

export const BACKUP_TABLES = [
  'meta',
  'profile',
  'actions',
  'plan',
  'assessments',
  'achievements',
  'settings',
] as const

export type BackupTableName = (typeof BACKUP_TABLES)[number]

const MetaSchema = z.object({
  key: z.string().min(1),
  schema_version: z.number().int().nonnegative(),
  app_version: z.string(),
  value: z.string().optional(),
})

const ProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  theme: z.enum(['dark', 'light', 'high-contrast']),
  goals: z.array(z.string()),
  onboarded: z.boolean(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  createdAt: z.number(),
  updatedAt: z.number(),
})

const PlanEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1),
  actionId: z.string(),
  status: z.enum(['pending', 'completed', 'skipped', 'swapped']),
  selfRating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).optional(),
  swapCount: z.number().int().nonnegative().optional(),
})

const AssessmentSchema = z.object({
  id: z.string().min(1),
  type: z.enum(ASSESSMENT_TYPES),
  score: z.number(),
  takenAt: z.number(),
})

const AchievementSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  unlockedAt: z.number(),
})

const SettingSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
})

export const BackupPayloadSchema = z.strictObject({
  schemaVersion: z.number().int().nonnegative(),
  appVersion: z.string(),
  exportedAt: z.string().min(1),
  tables: z.strictObject({
    meta: z.array(MetaSchema),
    profile: z.array(ProfileSchema),
    actions: z.array(ActionSchema),
    plan: z.array(PlanEntrySchema),
    assessments: z.array(AssessmentSchema),
    achievements: z.array(AchievementSchema),
    settings: z.array(SettingSchema),
  }),
})

export type BackupPayload = z.infer<typeof BackupPayloadSchema>

/** Delete every row in every table ("wipe local data", Settings). */
export async function wipeDatabase(database: DB = defaultDb): Promise<void> {
  const tables = BACKUP_TABLES.map((name) => database.table(name))
  await database.transaction('rw', tables, async () => {
    for (const name of BACKUP_TABLES) await database.table(name).clear()
  })
}

/** Read every table into the payload shape. */
async function snapshot(database: DB): Promise<BackupPayload> {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    tables: {
      meta: (await database.meta.toArray()) as BackupPayload['tables']['meta'],
      profile: (await database.profile.toArray()) as BackupPayload['tables']['profile'],
      actions: [...(await database.actions.toArray())],
      plan: (await database.plan.toArray()) as BackupPayload['tables']['plan'],
      assessments:
        (await database.assessments.toArray()) as BackupPayload['tables']['assessments'],
      achievements:
        (await database.achievements.toArray()) as BackupPayload['tables']['achievements'],
      settings: (await database.settings.toArray()) as BackupPayload['tables']['settings'],
    },
  }
}

/** Export everything as one encrypted envelope string (save it as a file). */
export async function createBackup(
  passphrase: string,
  database: DB = defaultDb,
): Promise<string> {
  return encryptJson(await snapshot(database), passphrase)
}

/**
 * Replace the entire local database with the contents of an export.
 * On any error the previous data is preserved (single transaction, rolled back).
 */
export async function restoreBackup(
  envelopeText: string,
  passphrase: string,
  database: DB = defaultDb,
): Promise<BackupPayload> {
  const payload = await decryptJson(envelopeText, passphrase, BackupPayloadSchema)

  const tables = BACKUP_TABLES.map((name) => database.table(name))
  await database.transaction('rw', tables, async () => {
    for (const name of BACKUP_TABLES) {
      await database.table(name).clear()
      const rows = payload.tables[name] as unknown[]
      if (rows.length > 0) await database.table(name).bulkPut(rows)
    }
  })

  return payload
}
