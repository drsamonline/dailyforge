// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Daily reminder using the local Notification API. PWA notifications fire only
 * while the app is open (AUDIT.md F-03); the UI says so. Settings live in the
 * local settings table, so they travel with an encrypted backup.
 */
import { SettingRepo } from '@dailyforge/storage'
import { isoDate } from './today'

export const REMINDER_ENABLED_KEY = 'reminder_enabled'
export const REMINDER_TIME_KEY = 'reminder_time'
export const DEFAULT_REMINDER_TIME = '09:00'

const FIRED_KEY = 'dailyforge.reminder.fired'
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export interface ReminderSettings {
  enabled: boolean
  time: string
}

export function isValidReminderTime(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value)
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function readReminderSettings(): Promise<ReminderSettings> {
  const settings = new SettingRepo()
  const [enabled, time] = await Promise.all([
    settings.get(REMINDER_ENABLED_KEY),
    settings.get(REMINDER_TIME_KEY),
  ])
  return {
    enabled: enabled === 'on',
    time: isValidReminderTime(time) ? time : DEFAULT_REMINDER_TIME,
  }
}

export async function saveReminderSettings(enabled: boolean, time: string): Promise<void> {
  const settings = new SettingRepo()
  await settings.set(REMINDER_ENABLED_KEY, enabled ? 'on' : 'off')
  await settings.set(REMINDER_TIME_KEY, time)
}

/** Ask for notification permission; returns the resulting state. */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return 'denied'
  if (Notification.permission !== 'default') return Notification.permission
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

function minutesOfDay(now: Date): number {
  return now.getHours() * 60 + now.getMinutes()
}

function targetMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
}

/**
 * Fire the reminder once per day from the chosen time onward (so a slow timer
 * tick or a late app launch cannot skip the day). Returns true only when a
 * notification was actually shown.
 */
export async function showDueReminder(now: Date = new Date()): Promise<boolean> {
  const settings = await readReminderSettings()
  if (!settings.enabled) return false
  if (!notificationsSupported() || Notification.permission !== 'granted') return false
  if (minutesOfDay(now) < targetMinutes(settings.time)) return false

  const today = isoDate(now)
  try {
    if (localStorage.getItem(FIRED_KEY) === today) return false
  } catch {
    // Storage unavailable: still allow one reminder this session.
  }

  try {
    new Notification('DailyForge', {
      body: 'One tiny action is waiting. Open the app when you are ready.',
      tag: 'dailyforge-daily-reminder',
    })
    try {
      localStorage.setItem(FIRED_KEY, today)
    } catch {
      // Best effort.
    }
    return true
  } catch {
    return false
  }
}
