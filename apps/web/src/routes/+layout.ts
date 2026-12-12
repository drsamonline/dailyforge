// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Static SPA mode — AGENTS.md §5 and ARCHITECTURE.md §2.
import { redirect } from '@sveltejs/kit'
import { ProfileRepo } from '@dailyforge/storage'

export const ssr = false
export const prerender = false

/**
 * First launch lands on onboarding until the profile is set up. A database
 * error must never trap the user in a redirect loop, so it falls through.
 */
export async function load({ url }: { url: URL }) {
  // Onboarding itself, plus Settings: after a wipe the database is empty and the
  // only way back is restoring an encrypted backup from Settings.
  if (url.pathname === '/onboarding' || url.pathname === '/settings') return {}

  let onboarded = true
  try {
    const profile = await new ProfileRepo().get()
    onboarded = profile.onboarded
  } catch (error) {
    console.error('could not read the profile:', error)
  }

  if (!onboarded) redirect(307, '/onboarding')
  return {}
}
