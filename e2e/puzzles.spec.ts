// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { expect, test, type Page } from '@playwright/test'
import { finishOnboarding } from './helpers'

/**
 * The daily pillar is chosen by date, so these tests pin the day's task by
 * writing a plan row for today (the same row the app writes on completion).
 * That makes the puzzle runners deterministic to exercise.
 */
async function seedTodayAction(page: Page, actionId: string): Promise<void> {
  await page.evaluate(async (id) => {
    const date = (() => {
      const now = new Date()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      return `${now.getFullYear()}-${month}-${day}`
    })()

    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('dailyforge')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('plan', 'readwrite')
        tx.objectStore('plan').put({ id: date, date, actionId: id, status: 'pending' })
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      }
    })
  }, actionId)
}

test('the sudoku task renders a full grid and takes input', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'cognition-sudoku-6')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: '6×6 sudoku' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Solve the grid' })).toBeVisible()

  // 6×6 grid: 36 cells, most of them empty and editable.
  const cells = page.locator('.cell')
  await expect(cells).toHaveCount(36)
  expect(await cells.evaluateAll((nodes) => nodes.filter((n) => (n as HTMLInputElement).disabled).length)).toBeGreaterThan(0)

  // The number pad writes into the first empty cell.
  await page.getByRole('button', { name: '1', exact: true }).click()
  const filled = await cells.evaluateAll(
    (nodes) => nodes.filter((n) => (n as HTMLInputElement).value !== '').length,
  )
  expect(filled).toBeGreaterThan(0)

  // Checking an incomplete grid explains what is still missing.
  await page.getByRole('button', { name: 'Check' }).click()
  await expect(page.getByRole('status').filter({ hasText: /still empty|clash/ })).toBeVisible()
})

test('the mental arithmetic task checks answers', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'cognition-math-medium')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: 'Mental arithmetic — medium' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Answer in your head' })).toBeVisible()

  // A wrong answer is marked as such and the next question appears.
  await page.locator('#math-answer').fill('999999')
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.getByRole('status')).toContainText('Not quite')
})

/**
 * Reads the grid the way a player sees it: given cells are disabled inputs,
 * editable cells are empty. Solving that in the test is the only way to prove
 * a nine-by-nine puzzle can actually be finished from the UI.
 */
async function readGrid(page: Page): Promise<number[]> {
  return page.locator('.cell').evaluateAll((nodes) =>
    nodes.map((node) => {
      const input = node as HTMLInputElement
      return input.disabled ? Number.parseInt(input.value, 10) : 0
    }),
  )
}

/** Plain backtracking solver: no library, so the test asserts the real answer. */
function solveGrid(puzzle: readonly number[]): number[] | null {
  const size = Math.round(Math.sqrt(puzzle.length))
  const boxW = size === 6 ? 3 : Math.round(Math.sqrt(size))
  const boxH = size === 6 ? 2 : Math.round(Math.sqrt(size))
  const board = [...puzzle]

  const allowed = (index: number, value: number): boolean => {
    const row = Math.floor(index / size)
    const col = index % size
    for (let i = 0; i < size; i += 1) {
      if (board[row * size + i] === value) return false
      if (board[i * size + col] === value) return false
    }
    const top = Math.floor(row / boxH) * boxH
    const left = Math.floor(col / boxW) * boxW
    for (let r = top; r < top + boxH; r += 1) {
      for (let c = left; c < left + boxW; c += 1) {
        if (board[r * size + c] === value) return false
      }
    }
    return true
  }

  const fill = (from: number): boolean => {
    let index = from
    while (index < board.length && board[index] !== 0) index += 1
    if (index === board.length) return true
    for (let value = 1; value <= size; value += 1) {
      if (!allowed(index, value)) continue
      board[index] = value
      if (fill(index + 1)) return true
      board[index] = 0
    }
    return false
  }

  return fill(0) ? board : null
}

test('a full 9×9 sudoku can be solved in the app', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'cognition-sudoku-9')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: '9×9 sudoku' })).toBeVisible()

  const cells = page.locator('.cell')
  await expect(cells).toHaveCount(81)

  const puzzle = await readGrid(page)
  const solution = solveGrid(puzzle)
  if (!solution) throw new Error('The generated grid had no solution.')

  // Fill every empty cell the way a player would: type the digit in.
  for (let index = 0; index < puzzle.length; index += 1) {
    if (puzzle[index] !== 0) continue
    await cells.nth(index).fill(String(solution[index]))
  }

  await page.getByRole('button', { name: 'Check' }).click()
  await expect(page.getByRole('status')).toHaveText('Solved. Nicely done.')
  await expect(page.getByText('Solved — mark the task complete below.')).toBeVisible()

  // A solved grid does not replace the one-action-a-day flow.
  await page.getByRole('button', { name: '3 — Just right' }).click()
  await expect(page.getByText(/Task logged in the app/)).toBeVisible()
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Forged for today' })).toBeVisible()
})

test('the timer runs a full countdown and unlocks completion', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'health-box-breathing')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: 'Box breathing' })).toBeVisible()
  const clock = page.getByRole('timer')
  await expect(clock).toHaveText('2:00')

  // Fake time only once the page is up, so loading stays on real timers.
  await page.clock.install()
  await page.getByRole('button', { name: 'Start timer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Running' })).toBeVisible()

  // runFor (not fastForward) fires every one-second tick of the countdown.
  await page.clock.runFor('02:00')

  await expect(clock).toHaveText('0:00')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  await expect(page.getByRole('status').filter({ hasText: 'Time is up' })).toBeVisible()

  await page.getByRole('button', { name: '3 — Just right' }).click()
  await expect(page.getByText(/Task logged in the app/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeEnabled()
})

test('the reaction runner completes five timed trials', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'speed-reaction-tap')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: 'Reaction time' })).toBeVisible()
  await page.getByRole('button', { name: 'Start reaction test' }).click()

  // The pad lights up after a random wait and only then counts a tap.
  const pad = page.getByRole('button', { name: 'Reaction pad: tap when it lights up' })
  for (let trial = 1; trial <= 5; trial += 1) {
    await expect(pad).toHaveText('TAP')
    await pad.click()
    // Let the pad go dark, so the next trial cannot read a stale "TAP".
    if (trial < 5) await expect(pad).toHaveText('…')
  }

  await expect(page.locator('.result')).toHaveText(/^Score: \d+ ms$/)

  // The result reached the day, not just the runner.
  await page.getByRole('button', { name: '3 — Just right' }).click()
  await expect(page.getByText(/Task logged in the app/)).toBeVisible()
})

test('the memory runner scores three rounds typed back by hand', async ({ page }) => {
  await finishOnboarding(page)
  await seedTodayAction(page, 'cognition-memory-span')
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 2, name: 'Memory recall' })).toBeVisible()
  await page.getByRole('button', { name: 'Start memory test' }).click()

  for (let round = 1; round <= 3; round += 1) {
    // The digits are hidden after 1.8 s, so wait for the round's own status
    // first and read the number straight from the DOM.
    await expect(
      page.getByRole('status').filter({ hasText: `Round ${round} of 3: memorise` }),
    ).toBeVisible()
    const shown = (await page.locator('.digits').textContent())?.trim() ?? ''
    expect(shown).toMatch(/^\d{6}$/)

    // fill() waits for the answer box, which only appears once the digits go.
    await page.locator('#memory-answer').fill(shown)
    await page.getByRole('button', { name: 'Next' }).click()
  }

  // Three perfect six-digit rounds mean every digit matched.
  await expect(page.locator('.result')).toHaveText('Score: 100 / 100')

  await page.getByRole('button', { name: '3 — Just right' }).click()
  await expect(page.getByText(/Task logged in the app/)).toBeVisible()
})
