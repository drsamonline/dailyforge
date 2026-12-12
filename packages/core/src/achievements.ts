// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Achievements: over fifty badges, each one a predicate over progress stats.
 * The copy lives next to its rule so the two cannot drift apart.
 */
import { PILLARS } from './seed'
import { ASSESSMENT_TYPES } from './assessments'
import { forgePoints, pillarsCovered, type ProgressStats } from './progress'

export interface AchievementRule {
  slug: string
  title: string
  description: string
  isUnlocked: (stats: ProgressStats, assessmentTypes: readonly string[]) => boolean
}

export const ACHIEVEMENT_RULES: readonly AchievementRule[] = [
  // --- First steps -------------------------------------------------------
  {
    slug: 'first-spark',
    title: 'First spark',
    description: 'Complete your first daily action.',
    isUnlocked: (stats) => stats.totalCompletions >= 1,
  },
  {
    slug: 'five-forged',
    title: 'Five forged',
    description: 'Complete five daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 5,
  },
  {
    slug: 'ten-forged',
    title: 'Ten forged',
    description: 'Complete ten daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 10,
  },
  {
    slug: 'fifteen-forged',
    title: 'Fifteen forged',
    description: 'Complete fifteen daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 15,
  },
  {
    slug: 'twenty-forged',
    title: 'Twenty forged',
    description: 'Complete twenty daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 20,
  },
  {
    slug: 'twenty-five-forged',
    title: 'Twenty-five forged',
    description: 'Complete twenty-five daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 25,
  },
  {
    slug: 'thirty-forged',
    title: 'Thirty forged',
    description: 'Complete thirty daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 30,
  },
  {
    slug: 'forty-forged',
    title: 'Forty forged',
    description: 'Complete forty daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 40,
  },
  {
    slug: 'fifty-forged',
    title: 'Fifty forged',
    description: 'Complete fifty daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 50,
  },
  {
    slug: 'seventy-forged',
    title: 'Seventy forged',
    description: 'Complete seventy daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 70,
  },
  {
    slug: 'hundred-forged',
    title: 'Hundred forged',
    description: 'Complete a hundred daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 100,
  },
  {
    slug: 'two-hundred-forged',
    title: 'Two hundred forged',
    description: 'Complete two hundred daily actions.',
    isUnlocked: (stats) => stats.totalCompletions >= 200,
  },

  // --- Streaks -----------------------------------------------------------
  {
    slug: 'three-day-streak',
    title: 'Three days hot',
    description: 'Complete an action three days in a row.',
    isUnlocked: (stats) => stats.longestStreak >= 3,
  },
  {
    slug: 'week-streak',
    title: 'Seven-day forge',
    description: 'Complete an action seven days in a row.',
    isUnlocked: (stats) => stats.longestStreak >= 7,
  },
  {
    slug: 'fortnight-streak',
    title: 'Fortnight of fire',
    description: 'Hold a fourteen-day streak.',
    isUnlocked: (stats) => stats.longestStreak >= 14,
  },
  {
    slug: 'month-streak',
    title: 'Month of momentum',
    description: 'Complete an action thirty days in a row.',
    isUnlocked: (stats) => stats.longestStreak >= 30,
  },
  {
    slug: 'two-month-streak',
    title: 'Two months forged',
    description: 'Hold a sixty-day streak.',
    isUnlocked: (stats) => stats.longestStreak >= 60,
  },
  {
    slug: 'three-month-streak',
    title: 'Quarter-year forged',
    description: 'Hold a ninety-day streak.',
    isUnlocked: (stats) => stats.longestStreak >= 90,
  },
  {
    slug: 'year-streak',
    title: 'Year forge',
    description: 'Hold a 365-day streak.',
    isUnlocked: (stats) => stats.longestStreak >= 365,
  },

  // --- Days active -------------------------------------------------------
  {
    slug: 'active-ten',
    title: 'Ten active days',
    description: 'Complete an action on ten different days.',
    isUnlocked: (stats) => stats.completedDays >= 10,
  },
  {
    slug: 'active-thirty',
    title: 'Thirty active days',
    description: 'Complete an action on thirty different days.',
    isUnlocked: (stats) => stats.completedDays >= 30,
  },
  {
    slug: 'active-hundred',
    title: 'Hundred active days',
    description: 'Complete an action on a hundred different days.',
    isUnlocked: (stats) => stats.completedDays >= 100,
  },

  // --- Pillar coverage ---------------------------------------------------
  {
    slug: 'two-pillars',
    title: 'Two pillars',
    description: 'Complete at least one action in two pillars.',
    isUnlocked: (stats) => pillarsCovered(stats) >= 2,
  },
  {
    slug: 'three-pillars',
    title: 'Three pillars',
    description: 'Complete at least one action in three pillars.',
    isUnlocked: (stats) => pillarsCovered(stats) >= 3,
  },
  {
    slug: 'four-pillars',
    title: 'Four pillars',
    description: 'Complete at least one action in four pillars.',
    isUnlocked: (stats) => pillarsCovered(stats) >= 4,
  },
  {
    slug: 'five-pillars',
    title: 'Five pillars',
    description: 'Complete at least one action in every pillar.',
    isUnlocked: (stats) => pillarsCovered(stats) === PILLARS.length,
  },
  {
    slug: 'balanced',
    title: 'Balanced',
    description: 'Complete at least two actions in every pillar.',
    isUnlocked: (stats) => PILLARS.every((pillar) => stats.pillarCounts[pillar] >= 2),
  },

  // --- Pillar volume -----------------------------------------------------
  {
    slug: 'speed-demon',
    title: 'Speed demon',
    description: 'Complete ten speed pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.speed >= 10,
  },
  {
    slug: 'strength-hero',
    title: 'Strength hero',
    description: 'Complete ten strength pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.strength >= 10,
  },
  {
    slug: 'activity-champion',
    title: 'Activity champion',
    description: 'Complete ten activity pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.activity >= 10,
  },
  {
    slug: 'health-guardian',
    title: 'Health guardian',
    description: 'Complete ten health pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.health >= 10,
  },
  {
    slug: 'cognition-sage',
    title: 'Cognition sage',
    description: 'Complete ten cognition pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.cognition >= 10,
  },
  {
    slug: 'total-speed',
    title: 'Total speed',
    description: 'Complete twenty speed pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.speed >= 20,
  },
  {
    slug: 'total-strength',
    title: 'Total strength',
    description: 'Complete twenty strength pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.strength >= 20,
  },
  {
    slug: 'total-activity',
    title: 'Total activity',
    description: 'Complete twenty activity pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.activity >= 20,
  },
  {
    slug: 'total-health',
    title: 'Total health',
    description: 'Complete twenty health pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.health >= 20,
  },
  {
    slug: 'total-cognition',
    title: 'Total cognition',
    description: 'Complete twenty cognition pillar actions.',
    isUnlocked: (stats) => stats.pillarCounts.cognition >= 20,
  },

  // --- Assessments -------------------------------------------------------
  {
    slug: 'quick-hands',
    title: 'Quick hands',
    description: 'Take the reaction-time assessment.',
    isUnlocked: (_stats, assessmentTypes) => assessmentTypes.includes('reaction'),
  },
  {
    slug: 'sharp-mind',
    title: 'Sharp mind',
    description: 'Take the memory assessment.',
    isUnlocked: (_stats, assessmentTypes) => assessmentTypes.includes('memory'),
  },
  {
    slug: 'all-assessments',
    title: 'All assessments',
    description: 'Take every available assessment at least once.',
    isUnlocked: (_stats, assessmentTypes) =>
      ASSESSMENT_TYPES.every((type) => assessmentTypes.includes(type)),
  },
  {
    slug: 'assessed-streak',
    title: 'Assessed and active',
    description: 'Take an assessment while holding a seven-day streak.',
    isUnlocked: (stats, assessmentTypes) => stats.longestStreak >= 7 && assessmentTypes.length > 0,
  },
  {
    slug: 'rated-five',
    title: 'Rated five',
    description: 'Self-rate five actions.',
    isUnlocked: (stats) => stats.ratedCount >= 5,
  },
  {
    slug: 'rated-ten',
    title: 'Rated ten',
    description: 'Self-rate ten actions.',
    isUnlocked: (stats) => stats.ratedCount >= 10,
  },
  {
    slug: 'rated-twenty',
    title: 'Rated twenty',
    description: 'Self-rate twenty actions.',
    isUnlocked: (stats) => stats.ratedCount >= 20,
  },
  {
    slug: 'rated-forty',
    title: 'Rated forty',
    description: 'Self-rate forty actions.',
    isUnlocked: (stats) => stats.ratedCount >= 40,
  },
  {
    slug: 'steady-start',
    title: 'Steady start',
    description: 'Hold a three-day streak while covering three pillars.',
    isUnlocked: (stats) => stats.longestStreak >= 3 && pillarsCovered(stats) >= 3,
  },
  {
    slug: 'well-rounded-week',
    title: 'Well-rounded week',
    description: 'Hold a seven-day streak while covering every pillar.',
    isUnlocked: (stats) => stats.longestStreak >= 7 && pillarsCovered(stats) === PILLARS.length,
  },
  {
    slug: 'dedicated',
    title: 'Dedicated',
    description: 'Hold a fourteen-day streak with thirty completions.',
    isUnlocked: (stats) => stats.longestStreak >= 14 && stats.totalCompletions >= 30,
  },
  {
    slug: 'bronze-rank',
    title: 'Bronze rank',
    description: 'Reach Bronze rank at 100 forge points.',
    isUnlocked: (stats) => forgePoints(stats) >= 100,
  },
  {
    slug: 'steel-rank',
    title: 'Steel rank',
    description: 'Reach Steel rank at 250 forge points.',
    isUnlocked: (stats) => forgePoints(stats) >= 250,
  },
  {
    slug: 'titanium-rank',
    title: 'Titanium rank',
    description: 'Reach Titanium rank at 450 forge points.',
    isUnlocked: (stats) => forgePoints(stats) >= 450,
  },
  {
    slug: 'obsidian-rank',
    title: 'Obsidian rank',
    description: 'Reach Obsidian rank at 700 forge points.',
    isUnlocked: (stats) => forgePoints(stats) >= 700,
  },
  {
    slug: 'mythril-rank',
    title: 'Mythril rank',
    description: 'Reach Mythril rank at 1000 forge points.',
    isUnlocked: (stats) => forgePoints(stats) >= 1000,
  },
]

export const ACHIEVEMENT_SLUGS: readonly string[] = ACHIEVEMENT_RULES.map((rule) => rule.slug)

export function achievementBySlug(slug: string): AchievementRule | undefined {
  return ACHIEVEMENT_RULES.find((rule) => rule.slug === slug)
}

/** Slugs that should be unlocked but are not yet (callers persist them). */
export function newlyUnlocked(
  stats: ProgressStats,
  assessmentTypes: readonly string[],
  unlockedSlugs: readonly string[],
): string[] {
  const unlocked = new Set(unlockedSlugs)
  return ACHIEVEMENT_RULES.filter(
    (rule) => !unlocked.has(rule.slug) && rule.isUnlocked(stats, assessmentTypes),
  ).map((rule) => rule.slug)
}
