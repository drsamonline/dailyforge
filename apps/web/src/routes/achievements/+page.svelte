<!-- SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { ACHIEVEMENT_RULES } from '@dailyforge/core'
  import { AchievementRepo } from '@dailyforge/storage'
  import { loadProgress } from '#lib/appData'

  interface Badge {
    slug: string
    title: string
    description: string
    unlocked: boolean
    unlockedAt?: number
  }

  let badges = $state<Badge[]>([])
  let loading = $state(true)
  let error = $state<string | null>(null)

  const unlockedCount = $derived(badges.filter((badge) => badge.unlocked).length)

  onMount(() => {
    void (async () => {
      try {
        // loadProgress also reconciles badges earned before achievements shipped.
        await loadProgress()
        const rows = await new AchievementRepo().listAll()
        const unlocked = new Map(rows.map((row) => [row.slug, row.unlockedAt]))
        badges = ACHIEVEMENT_RULES.map((rule) => ({
          slug: rule.slug,
          title: rule.title,
          description: rule.description,
          unlocked: unlocked.has(rule.slug),
          ...(unlocked.get(rule.slug) ? { unlockedAt: unlocked.get(rule.slug) } : {}),
        }))
      } catch (cause) {
        console.error('could not load achievements:', cause)
        error = 'Could not read your achievements.'
      } finally {
        loading = false
      }
    })()
  })
</script>

<svelte:head>
  <title>Achievements — DailyForge</title>
</svelte:head>

<header class="hero">
  <p class="eyebrow">Shelf</p>
  <h1>Achievements</h1>
  <p class="lede">{unlockedCount} of {ACHIEVEMENT_RULES.length} unlocked.</p>
</header>

{#if error}
  <p class="error" role="alert">{error}</p>
{:else if loading}
  <p class="status" role="status">Loading achievements…</p>
{:else}
  <ul class="badges">
    {#each badges as badge (badge.slug)}
      <li class="badge" class:locked={!badge.unlocked}>
        <h2>{badge.title}</h2>
        <p class="description">{badge.description}</p>
        <p class="state">
          {#if badge.unlocked}
            <span class="done">Unlocked</span>
            {#if badge.unlockedAt}
              <time datetime={new Date(badge.unlockedAt).toISOString()}>
                {new Date(badge.unlockedAt).toLocaleDateString()}
              </time>
            {/if}
          {:else}
            <span class="locked-label">Locked</span>
          {/if}
        </p>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .hero {
    margin-bottom: var(--space-lg);
  }

  .eyebrow {
    margin: 0;
    font-size: 0.75rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-accent-alt);
  }

  h1 {
    margin: var(--space-xs) 0;
    font-size: 2rem;
  }

  .lede {
    margin: 0;
    color: var(--color-muted);
    font-family: var(--font-numeric);
  }

  .badges {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-sm);
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  }

  .badge {
    background: var(--color-surface);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-md);
    padding: var(--space-md);
  }

  .badge.locked {
    border-color: var(--color-border);
  }

  h2 {
    margin: 0 0 var(--space-xs);
    font-size: 1rem;
    color: var(--color-accent-soft);
  }

  .badge.locked h2 {
    color: var(--color-muted);
  }

  .description {
    margin: 0 0 var(--space-sm);
    font-size: 0.9rem;
    color: var(--color-text);
  }

  .state {
    margin: 0;
    font-size: 0.8rem;
    display: flex;
    gap: var(--space-sm);
    align-items: center;
  }

  .done {
    color: var(--color-success);
    font-weight: 700;
  }

  .locked-label {
    color: var(--color-muted);
  }

  time {
    color: var(--color-muted);
    font-family: var(--font-numeric);
  }

  .error {
    color: var(--color-danger);
  }

  .status {
    color: var(--color-muted);
  }
</style>
