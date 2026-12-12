// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import { median, memoryScore, randomDigits, reactionScore } from '../src/assessments'

describe('median', () => {
  it('handles odd and even lengths', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
    expect(median([])).toBe(0)
  })
})

describe('reactionScore', () => {
  it('discards the first trial and takes the median of the rest', () => {
    // 900 is the practice trial; the rest are 290, 300, 305, 310 -> median 302.5
    expect(reactionScore([900, 300, 290, 310, 305])).toBe(303)
  })

  it('returns 0 when there are too few trials', () => {
    expect(reactionScore([300, 310])).toBe(0)
    expect(reactionScore([])).toBe(0)
  })

  it('ignores non-positive and non-finite trials', () => {
    expect(reactionScore([500, 200, 0, Number.NaN, 260])).toBe(230)
  })
})

describe('memoryScore', () => {
  it('scores fully correct answers as 100', () => {
    expect(memoryScore(['123456', '654321'], ['123456', '654321'])).toBe(100)
  })

  it('scores digit-by-digit partial recall', () => {
    // 3 of 6 digits right in one round of six digits -> 50
    expect(memoryScore(['123456'], ['123999'])).toBe(50)
  })

  it('handles different round counts and empty input', () => {
    expect(memoryScore(['123456', '111111'], ['123456'])).toBe(100)
    expect(memoryScore([], [])).toBe(0)
  })
})

describe('randomDigits', () => {
  it('produces the requested number of digits', () => {
    const digits = randomDigits(6)
    expect(digits).toHaveLength(6)
    expect(/^\d{6}$/.test(digits)).toBe(true)
  })
})
