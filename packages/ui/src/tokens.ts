// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * The single source of colours, spacing and fonts (AGENTS.md §5).
 * Components must read these through CSS custom properties, never hard-code.
 * Three palettes share one token shape: dark (default), light, high-contrast.
 */
export const THEMES = ['dark', 'light', 'high-contrast'] as const
export type ThemeName = (typeof THEMES)[number]

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

interface ColorPalette {
  background: string
  surface: string
  surfaceRaised: string
  border: string
  borderStrong: string
  text: string
  muted: string
  accent: string
  accentAlt: string
  accentSoft: string
  onAccent: string
  onDanger: string
  steel: string
  success: string
  danger: string
}

const dark: ColorPalette = {
  background: '#0E0F12',
  surface: '#151821',
  surfaceRaised: '#1C2030',
  border: '#2A3048',
  borderStrong: '#414A6B',
  text: '#E7E9EF',
  muted: '#9AA3B8',
  accent: '#FF6A00',
  accentAlt: '#FFB300',
  accentSoft: '#FFE082',
  onAccent: '#14100C',
  onDanger: '#1A0507',
  steel: '#4A6FA5',
  success: '#7CFFB2',
  danger: '#FF4D5E',
}

const light: ColorPalette = {
  background: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceRaised: '#EFEBE3',
  border: '#D6CFC2',
  borderStrong: '#A9A091',
  text: '#1C1A16',
  muted: '#5B564C',
  accent: '#C2410C',
  accentAlt: '#9A3412',
  accentSoft: '#9A3412',
  onAccent: '#FFFFFF',
  onDanger: '#FFFFFF',
  steel: '#33557B',
  success: '#166534',
  danger: '#B91C1C',
}

const highContrast: ColorPalette = {
  background: '#000000',
  surface: '#000000',
  surfaceRaised: '#0A0A0A',
  border: '#FFFFFF',
  borderStrong: '#FFFFFF',
  text: '#FFFFFF',
  muted: '#D9D9D9',
  accent: '#FFD400',
  accentAlt: '#FFE066',
  accentSoft: '#FFE066',
  onAccent: '#000000',
  onDanger: '#000000',
  steel: '#9BC2FF',
  success: '#7CFFB2',
  danger: '#FF8A8A',
}

const PALETTES: Record<ThemeName, ColorPalette> = {
  dark,
  light,
  'high-contrast': highContrast,
}

export const tokens = {
  color: dark,
  space: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
  },
  font: {
    body: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
    numeric: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
} as const

/** CSS custom properties for one theme, ready to spread onto a root element. */
export function cssVariables(theme: ThemeName = 'dark'): Record<`--${string}`, string> {
  const color = PALETTES[theme]
  return {
    '--color-bg': color.background,
    '--color-surface': color.surface,
    '--color-surface-raised': color.surfaceRaised,
    '--color-border': color.border,
    '--color-border-strong': color.borderStrong,
    '--color-text': color.text,
    '--color-muted': color.muted,
    '--color-accent': color.accent,
    '--color-accent-alt': color.accentAlt,
    '--color-accent-soft': color.accentSoft,
    '--color-on-accent': color.onAccent,
    '--color-on-danger': color.onDanger,
    '--color-steel': color.steel,
    '--color-success': color.success,
    '--color-danger': color.danger,
    '--space-xs': tokens.space.xs,
    '--space-sm': tokens.space.sm,
    '--space-md': tokens.space.md,
    '--space-lg': tokens.space.lg,
    '--space-xl': tokens.space.xl,
    '--radius-sm': tokens.radius.sm,
    '--radius-md': tokens.radius.md,
    '--radius-lg': tokens.radius.lg,
    '--font-body': tokens.font.body,
    '--font-numeric': tokens.font.numeric,
  }
}
