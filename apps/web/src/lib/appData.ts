// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * One place that turns the database into the numbers the screens show:
 * progress stats, momentum, rank, achievements and assessments.
 */
import { ACTIONS_BY_ID } from '@dailyforge/content'
import {
  achievementBySlug,
  computeStats,
  forgePoints,
  momentum as momentumFor,
  newlyUnlocked,
  rankFor,
  type AssessmentType,
  type Pillar,
  type ProgressStats,
  type RankInfo,
} from '@dailyforge/core'
import {
  AchievementRepo,
  AssessmentRepo,
  PlanRepo,
} from '@dailyforge/storage'
import type { PlanEntry } from '@dailyforge/storage'
import { completeToday, isoDate, type SelfRating, type TodayView } from './today'

export function pillarOf(actionId: string): Pillar | undefined {
  return ACTIONS_BY_ID.get(actionId)?.pillar
}

export interface AppProgress {
  stats: ProgressStats
  momentum: number
  points: number
  rank: RankInfo
  unlocked: Set<string>
  assessmentTypes: string[]
  plan: PlanEntry[]
  assessments: Array<{ id: string; type: AssessmentType; score: number; takenAt: number }>
}

/**
 * Read progress and reconcile achievements (so a restored backup shows the
 * badges it earned). Unlocks are idempotent.
 */
export async function loadProgress(todayISO: string = isoDate()): Promise<AppProgress> {
  const plan = await new PlanRepo().list()
  const assessments = await new AssessmentRepo().listAll()
  const unlockedRows = await new AchievementRepo().listAll()

  const stats = computeStats(plan, pillarOf, todayISO)
  const assessmentTypes = [...new Set(assessments.map((row) => row.type))]
  const already = new Set(unlockedRows.map((row) => row.slug))

  const toUnlock = newlyUnlocked(stats, assessmentTypes, [...already])
  const achievements = new AchievementRepo()
  for (const slug of toUnlock) {
    await achievements.unlock({ slug })
    already.add(slug)
  }

  const points = forgePoints(stats)

  return {
    stats,
    momentum: momentumFor(stats, todayISO),
    points,
    rank: rankFor(points),
    unlocked: already,
    assessmentTypes,
    plan,
    assessments,
  }
}

/**
 * Mark today's action done, then unlock any achievement it earned.
 * Returns the titles newly unlocked so the UI can say so.
 */
export async function completeAndSync(
  view: TodayView,
  rating: SelfRating,
): Promise<string[]> {
  const before = new Set((await new AchievementRepo().listAll()).map((row) => row.slug))
  await completeToday(view, rating)
  // loadProgress persists every achievement the new stats satisfy.
  const progress = await loadProgress(view.dateISO)
  return [...progress.unlocked]
    .filter((slug) => !before.has(slug))
    .map((slug) => achievementBySlug(slug)?.title ?? slug)
}
