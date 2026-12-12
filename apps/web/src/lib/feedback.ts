// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Completion feedback: an anvil clang synthesised on the device and a short
 * haptic pattern per pillar. Nothing is downloaded — the sound is generated
 * with WebAudio, so the offline and zero-network guarantees hold.
 */
import type { Pillar } from '@dailyforge/core'
import { SettingRepo } from '@dailyforge/storage'

export const SOUND_KEY = 'sound_enabled'
export const HAPTICS_KEY = 'haptics_enabled'

/** Per-pillar haptic patterns (ms on/off). */
const HAPTIC_PATTERNS: Record<Pillar, readonly number[]> = {
  speed: [15, 30, 15],
  strength: [45],
  activity: [25, 35, 25],
  health: [20, 20, 20],
  cognition: [10, 40, 10],
}

export interface FeedbackSettings {
  sound: boolean
  haptics: boolean
}

/** Settings default to on; only an explicit `off` disables them. */
export async function readFeedbackSettings(): Promise<FeedbackSettings> {
  const settings = new SettingRepo()
  const [sound, haptics] = await Promise.all([
    settings.get(SOUND_KEY),
    settings.get(HAPTICS_KEY),
  ])
  return { sound: sound !== 'off', haptics: haptics !== 'off' }
}

let context: AudioContext | null = null

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    context ??= new Ctor()
    if (context.state === 'suspended') void context.resume()
    return context
  } catch {
    return null
  }
}

/** A short metallic strike: three detuned partials plus a noise transient. */
export function playAnvilClang(): void {
  const ctx = audioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.18, now)
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
    master.connect(ctx.destination)

    const partials: ReadonlyArray<readonly [number, number]> = [
      [1046.5, 0.7],
      [1568, 0.35],
      [2637, 0.18],
    ]
    for (const [frequency, level] of partials) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(frequency, now)
      gain.gain.setValueAtTime(level, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36)
      osc.connect(gain).connect(master)
      osc.start(now)
      osc.stop(now + 0.4)
    }

    const strikeSeconds = 0.05
    const buffer = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * strikeSeconds),
      ctx.sampleRate,
    )
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
    }
    const noise = ctx.createBufferSource()
    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.3, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + strikeSeconds)
    noise.buffer = buffer
    noise.connect(noiseGain).connect(master)
    noise.start(now)
  } catch {
    // Audio can be unavailable (autoplay policy, headless); never block a save.
  }
}

/** Vibrate with the pillar's pattern where the device supports it. */
export function vibrateForPillar(pillar: Pillar): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate([...HAPTIC_PATTERNS[pillar]])
  } catch {
    // Haptics are best-effort.
  }
}

/** Play the feedback the user has enabled. Never throws. */
export async function celebrateCompletion(pillar: Pillar): Promise<void> {
  try {
    const { sound, haptics } = await readFeedbackSettings()
    if (sound) playAnvilClang()
    if (haptics) vibrateForPillar(pillar)
  } catch {
    // Feedback must never interfere with saving progress.
  }
}
