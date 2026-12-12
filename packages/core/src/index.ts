// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
export { mulberry32 } from './prng'
export type { Rng } from './prng'
export {
  dailySeed,
  seedDigest,
  readUint32LE,
  toHex,
  fromHex,
  PILLARS,
} from './seed'
export type { Pillar } from './seed'
export {
  selectDailyAction,
  pickForDifficulty,
  adaptiveDifficulty,
  stepDifficulty,
  DIFFICULTY_FALLBACK_ORDER,
} from './engine'
export type { ActionLike, Difficulty } from './engine'
export { buildProgram, PROGRAM_DAYS } from './program'
export type { ProgramDay, ProgramDayStatus, ProgramView } from './program'
export {
  computeStats,
  streaks,
  momentum,
  forgePoints,
  rankFor,
  pillarsCovered,
  shiftDate,
  toUtcDay,
  RANKS,
} from './progress'
export type { ProgressStats, PlanLike, PlanStatus, Rank, RankInfo } from './progress'
export {
  ACHIEVEMENT_RULES,
  ACHIEVEMENT_SLUGS,
  achievementBySlug,
  newlyUnlocked,
} from './achievements'
export type { AchievementRule } from './achievements'
export {
  generateSudoku,
  countSolutions,
  sudokuConflicts,
  sudokuSolved,
  isAllowed,
  boxDimensions,
  targetClues,
  mathQuestions,
  sudokuSizeFor,
  makeRng,
} from './puzzles'
export type { SudokuPuzzle, SudokuSize, MathQuestion } from './puzzles'
export {
  ASSESSMENT_TYPES,
  median,
  reactionScore,
  memoryScore,
  randomDigits,
  REACTION_TRIALS,
  MEMORY_ROUNDS,
  MEMORY_DIGITS,
} from './assessments'
export type { AssessmentType } from './assessments'
