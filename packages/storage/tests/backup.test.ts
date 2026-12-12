// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { DB } from '../src/schema'
import { createBackup, restoreBackup } from '../src/backup'
import { ActionRepo, MetaRepo, PlanRepo, ProfileRepo } from '../src/repositories'

let db: DB

beforeEach(async () => {
  db = new DB(`dailyforge-test-${crypto.randomUUID()}`)
  await db.open()
})

const PASSPHRASE = 'export-me'

describe('encrypted backup round-trip', () => {
  it('restores an identical database after a wipe', async () => {
    await new ProfileRepo(db).update({ name: 'Sohil', goals: ['strength'] })
    await new ActionRepo(db).ensureCatalog()
    await new PlanRepo(db).upsert({
      date: '2026-12-08',
      actionId: 'speed-reaction-tap',
      status: 'completed',
      selfRating: 3,
    })
    const saltBefore = await new MetaRepo(db).getOrCreateSalt()

    const before = {
      profile: await db.profile.toArray(),
      plan: await db.plan.toArray(),
      actions: await db.actions.toArray(),
      meta: await db.meta.toArray(),
    }

    const envelope = await createBackup(PASSPHRASE, db)

    for (const name of ['profile', 'plan', 'actions', 'meta']) {
      await db.table(name).clear()
    }

    await restoreBackup(envelope, PASSPHRASE, db)

    expect(await db.profile.toArray()).toEqual(before.profile)
    expect(await db.plan.toArray()).toEqual(before.plan)
    expect(await db.actions.toArray()).toEqual(before.actions)
    expect(await db.meta.toArray()).toEqual(before.meta)
    expect(await new MetaRepo(db).getOrCreateSalt()).toEqual(saltBefore)
  })

  it('preserves the existing database when the passphrase is wrong', async () => {
    await new ProfileRepo(db).update({ name: 'Keep me' })
    const envelope = await createBackup(PASSPHRASE, db)
    const profileBefore = await db.profile.toArray()

    await expect(restoreBackup(envelope, 'wrong passphrase', db)).rejects.toMatchObject({
      code: 'decrypt_failed',
    })
    expect(await db.profile.toArray()).toEqual(profileBefore)
  })

  it('rejects a tampered backup without touching the database', async () => {
    await new ProfileRepo(db).update({ name: 'Keep me' })
    const envelope = await createBackup(PASSPHRASE, db)
    const parsed = JSON.parse(envelope) as { ciphertext: string }
    parsed.ciphertext = `${parsed.ciphertext.slice(0, -4)}AAAA`
    const profileBefore = await db.profile.toArray()

    await expect(
      restoreBackup(JSON.stringify(parsed), PASSPHRASE, db),
    ).rejects.toMatchObject({ code: 'decrypt_failed' })
    expect(await db.profile.toArray()).toEqual(profileBefore)
  })

  it('rejects a payload that is not a DailyForge backup', async () => {
    const { encryptJson } = await import('@dailyforge/crypto')
    const notABackup = await encryptJson({ tables: { plan: 'nope' } }, PASSPHRASE)
    await expect(restoreBackup(notABackup, PASSPHRASE, db)).rejects.toMatchObject({
      code: 'invalid_payload',
    })
  })
})

describe('repositories', () => {
  it('creates the profile once and updates it in place', async () => {
    const repo = new ProfileRepo(db)
    const first = await repo.get()
    const second = await repo.get()
    expect(second.id).toBe(first.id)

    const updated = await repo.update({ name: 'Renamed' })
    expect(updated.name).toBe('Renamed')
    expect(await db.profile.count()).toBe(1)
  })

  it('refuses a plan entry for an action outside the catalog', async () => {
    await expect(
      new PlanRepo(db).upsert({ date: '2026-12-08', actionId: 'nope', status: 'pending' }),
    ).rejects.toThrow(/unknown action id/)
  })

  it('upserts the same day instead of duplicating it', async () => {
    const repo = new PlanRepo(db)
    await repo.upsert({ date: '2026-12-08', actionId: 'health-box-breathing', status: 'pending' })
    await repo.upsert({
      date: '2026-12-08',
      actionId: 'health-box-breathing',
      status: 'completed',
      selfRating: 4,
    })

    const rows = await db.plan.toArray()
    expect(rows).toHaveLength(1)
    expect(rows[0]?.status).toBe('completed')
    expect(rows[0]?.selfRating).toBe(4)
  })
})
