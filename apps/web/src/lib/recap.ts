// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Weekly recap image, drawn on a canvas and saved locally. No network, no
 * remote fonts or images: everything comes from the token palette.
 */
import { PILLARS, type Pillar } from '@dailyforge/core'
import { tokens } from '@dailyforge/ui'

export interface RecapData {
  weekStart: string
  weekEnd: string
  /** Days with at least one completion in the window (0–7). */
  daysActive: number
  completions: number
  currentStreak: number
  longestStreak: number
  momentum: number
  pillarCounts: Record<Pillar, number>
  unlocked: number
  totalAchievements: number
}

const WIDTH = 1200
const HEIGHT = 630
const MARGIN = 64

const FONT_BODY = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif'
const FONT_NUMERIC = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

export function recapFilename(weekEnd: string): string {
  return `dailyforge-week-${weekEnd}.png`
}

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, height / 2, width / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function draw(canvas: HTMLCanvasElement, data: RecapData): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not create the recap canvas.')

  const color = tokens.color
  canvas.width = WIDTH
  canvas.height = HEIGHT

  ctx.fillStyle = color.background
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.fillStyle = color.accent
  ctx.fillRect(0, 0, WIDTH, 10)

  // Header
  ctx.fillStyle = color.accentAlt
  ctx.font = `700 18px ${FONT_BODY}`
  ctx.fillText('DAILYFORGE — WEEKLY RECAP', MARGIN, 74)

  ctx.fillStyle = color.text
  ctx.font = `700 52px ${FONT_BODY}`
  ctx.fillText('This week in the forge', MARGIN, 138)

  ctx.fillStyle = color.muted
  ctx.font = `400 22px ${FONT_NUMERIC}`
  ctx.textAlign = 'right'
  ctx.fillText(`${shortDate(data.weekStart)} – ${shortDate(data.weekEnd)}`, WIDTH - MARGIN, 74)
  ctx.textAlign = 'left'

  // Left: headline number and supporting stats
  ctx.fillStyle = color.accent
  ctx.font = `700 112px ${FONT_NUMERIC}`
  ctx.fillText(`${data.daysActive}/7`, MARGIN, 286)

  ctx.fillStyle = color.muted
  ctx.font = `400 22px ${FONT_BODY}`
  ctx.fillText('days forged this week', MARGIN, 322)

  const stats: ReadonlyArray<readonly [string, string]> = [
    ['Current streak', `${data.currentStreak} days`],
    ['Best streak', `${data.longestStreak} days`],
    ['Momentum', `${data.momentum}/100`],
    ['Actions done', `${data.completions}`],
  ]

  let statX = MARGIN
  for (const [label, value] of stats) {
    ctx.fillStyle = color.text
    ctx.font = `700 30px ${FONT_NUMERIC}`
    ctx.fillText(value, statX, 410)
    ctx.fillStyle = color.muted
    ctx.font = `400 18px ${FONT_BODY}`
    ctx.fillText(label, statX, 438)
    statX += 132
  }

  // Right: this week's pillar balance
  const panelX = 620
  const panelWidth = WIDTH - MARGIN - panelX
  ctx.fillStyle = color.surface
  roundedRect(ctx, panelX, 176, panelWidth, 286, 20)
  ctx.fill()

  ctx.fillStyle = color.muted
  ctx.font = `700 16px ${FONT_BODY}`
  ctx.fillText('PILLAR BALANCE THIS WEEK', panelX + 28, 216)

  const max = Math.max(1, ...PILLARS.map((pillar) => data.pillarCounts[pillar]))
  PILLARS.forEach((pillar, index) => {
    const y = 248 + index * 40
    ctx.fillStyle = color.text
    ctx.font = `600 17px ${FONT_BODY}`
    ctx.fillText(pillar, panelX + 28, y + 13)

    const trackX = panelX + 150
    const trackWidth = panelWidth - 150 - 56
    ctx.fillStyle = color.border
    roundedRect(ctx, trackX, y, trackWidth, 14, 7)
    ctx.fill()

    const filled = Math.round((data.pillarCounts[pillar] / max) * trackWidth)
    if (filled > 0) {
      ctx.fillStyle = color.accent
      roundedRect(ctx, trackX, y, Math.max(8, filled), 14, 7)
      ctx.fill()
    }

    ctx.fillStyle = color.muted
    ctx.font = `600 15px ${FONT_NUMERIC}`
    ctx.textAlign = 'right'
    ctx.fillText(`${data.pillarCounts[pillar]}`, panelX + panelWidth - 24, y + 13)
    ctx.textAlign = 'left'
  })

  // Footer
  ctx.strokeStyle = color.border
  ctx.beginPath()
  ctx.moveTo(MARGIN, 520)
  ctx.lineTo(WIDTH - MARGIN, 520)
  ctx.stroke()

  ctx.fillStyle = color.accentSoft
  ctx.font = `700 22px ${FONT_BODY}`
  ctx.fillText(
    `${data.unlocked} of ${data.totalAchievements} achievements unlocked`,
    MARGIN,
    562,
  )

  ctx.fillStyle = color.muted
  ctx.font = `400 18px ${FONT_BODY}`
  ctx.fillText('Computed on this device. Nothing was uploaded.', MARGIN, 598)
}

/** Render the recap and trigger a local PNG download. Returns the filename. */
export async function downloadWeeklyRecap(data: RecapData): Promise<string> {
  const canvas = document.createElement('canvas')
  draw(canvas, data)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), 'image/png')
  })
  if (!blob) throw new Error('Could not render the recap image.')

  const url = URL.createObjectURL(blob)
  const filename = recapFilename(data.weekEnd)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return filename
}
