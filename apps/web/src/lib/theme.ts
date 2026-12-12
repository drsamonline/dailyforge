// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { ThemeName } from '@dailyforge/ui'
import { ProfileRepo } from '@dailyforge/storage'

export const THEME_KEY = 'dailyforge.theme'

/**
 * Apply a theme for this device, persist it to the profile (so encrypted
 * backups carry it), and broadcast it to the layout without a reload.
 */
export async function applyTheme(theme: ThemeName): Promise<void> {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Private mode: the choice still applies for this session.
  }
  window.dispatchEvent(new CustomEvent('dailyforge:theme', { detail: theme }))
  await new ProfileRepo().update({ theme })
}

/** The theme to show now: an explicit device choice, else the profile. */
export async function currentTheme(): Promise<ThemeName> {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'dark' || stored === 'light' || stored === 'high-contrast') return stored
  } catch {
    // Fall through to the profile.
  }
  try {
    const profile = await new ProfileRepo().get()
    if (profile.theme === 'light' || profile.theme === 'high-contrast') return profile.theme
  } catch {
    // Fall through to the default.
  }
  return 'dark'
}
