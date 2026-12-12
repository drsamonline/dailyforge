<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { cssVariables, isThemeName, type ThemeName } from '@dailyforge/ui'
  import { ProfileRepo } from '@dailyforge/storage'
  import { showDueReminder } from '#lib/reminders'

  let { children } = $props()

  const THEME_KEY = 'dailyforge.theme'

  let theme = $state<ThemeName>('dark')

  const tokenStyles = $derived(
    Object.entries(cssVariables(theme))
      .map(([name, value]) => `${name}: ${value}`)
      .join('; '),
  )

  function applyThemeEvent(event: Event) {
    const next = (event as CustomEvent<unknown>).detail
    if (isThemeName(next)) theme = next
  }

  onMount(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY)
      if (isThemeName(stored)) theme = stored
      else {
        // No explicit choice on this device: honour the (restored) profile.
        void new ProfileRepo()
          .get()
          .then((profile) => {
            if (isThemeName(profile.theme)) theme = profile.theme
          })
          .catch(() => undefined)
      }
    } catch {
      // Storage unavailable: keep the default palette.
    }

    window.addEventListener('dailyforge:theme', applyThemeEvent)

    // Check for a due daily reminder now and once a minute while the app is open.
    void showDueReminder()
    const reminderTimer = setInterval(() => void showDueReminder(), 60_000)

    return () => {
      window.removeEventListener('dailyforge:theme', applyThemeEvent)
      clearInterval(reminderTimer)
    }
  })

  const links = [
    { href: '/', label: 'Today' },
    { href: '/tasks', label: 'Tasks' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/program', label: 'Program' },
    { href: '/assessments', label: 'Assessments' },
    { href: '/achievements', label: 'Achievements' },
    { href: '/skill-tree', label: 'Skill tree' },
    { href: '/settings', label: 'Settings' },
  ]
</script>

<div class="app" data-theme={theme} style={tokenStyles}>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <nav class="app-nav" aria-label="Main">
    <a class="brand" href="/">DailyForge</a>
    <ul class="links">
      {#each links as link (link.href)}
        <li><a href={link.href}>{link.label}</a></li>
      {/each}
    </ul>
  </nav>
  <main id="main-content" class="app-main" tabindex="-1">{@render children()}</main>
</div>

<style>
  :global(html),
  :global(body) {
    margin: 0;
    padding: 0;
  }

  :global(*),
  :global(*::before),
  :global(*::after) {
    box-sizing: border-box;
  }

  .app {
    min-height: 100vh;
    background: var(--color-bg);
    color: var(--color-text);
    font-family: var(--font-body);
    line-height: 1.55;
  }

  /* WCAG 2.4.1: let keyboard users jump past the nav links. */
  .skip-link {
    position: fixed;
    top: var(--space-sm);
    left: var(--space-sm);
    z-index: 10;
    padding: var(--space-sm) var(--space-md);
    background: var(--color-accent);
    color: var(--color-bg);
    font-weight: 700;
    border-radius: var(--radius-sm);
    text-decoration: none;
    transform: translateY(-200%);
  }

  .skip-link:focus {
    transform: none;
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .app-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--space-sm) var(--space-md);
    max-width: 860px;
    margin: 0 auto;
    padding: var(--space-md);
    border-bottom: 1px solid var(--color-border);
  }

  .brand {
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--color-accent-soft);
    text-decoration: none;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-sm);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .links a {
    display: inline-block;
    /* Keeps every nav target at or above the 24x24 CSS px minimum (WCAG 2.5.8). */
    padding: 0.4rem 0.6rem;
    color: var(--color-muted);
    text-decoration: none;
    font-size: 0.9rem;
    border-radius: var(--radius-sm);
  }

  .links a:hover {
    color: var(--color-text);
    background: var(--color-surface);
  }

  :global(.app-nav a:focus-visible) {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .app-main {
    max-width: 860px;
    margin: 0 auto;
    padding: var(--space-xl) var(--space-md);
  }
</style>
