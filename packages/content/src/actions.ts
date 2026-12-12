// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0

/**
 * The full DailyForge action catalog, composed from one module per pillar.
 *
 * Every task states exactly what to do in `steps`, names whether the work is
 * physical, mental or mindfulness, and says how the app will run it: a countdown
 * timer, a step checklist, or a puzzle it can generate and check. Nothing is
 * longer than 10 minutes and nothing needs equipment.
 */
import type { Action } from './schema'
import { SPEED_ACTIONS } from './catalog/speed'
import { STRENGTH_ACTIONS } from './catalog/strength'
import { ACTIVITY_ACTIONS } from './catalog/activity'
import { HEALTH_ACTIONS } from './catalog/health'
import { COGNITION_ACTIONS } from './catalog/cognition'

export const ACTION_CATALOG: readonly Action[] = [
  ...SPEED_ACTIONS,
  ...STRENGTH_ACTIONS,
  ...ACTIVITY_ACTIONS,
  ...HEALTH_ACTIONS,
  ...COGNITION_ACTIONS,
]

export const ACTIONS_BY_ID = new Map(ACTION_CATALOG.map((action) => [action.id, action]))
