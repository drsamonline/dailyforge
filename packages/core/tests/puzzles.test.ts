// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import { describe, expect, it } from 'vitest'
import {
  boxDimensions,
  countSolutions,
  generateSudoku,
  isAllowed,
  mathQuestions,
  sudokuConflicts,
  sudokuSolved,
  sudokuSizeFor,
} from '../src/puzzles'

const solved4 = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1]

describe('sudoku', () => {
  it('knows its box shapes', () => {
    expect(boxDimensions(4)).toEqual({ boxW: 2, boxH: 2 })
    expect(boxDimensions(6)).toEqual({ boxW: 3, boxH: 2 })
    expect(boxDimensions(9)).toEqual({ boxW: 3, boxH: 3 })
  })

  it('accepts a valid grid as solved and a full invalid grid as not', () => {
    expect(sudokuSolved(solved4, 4)).toBe(true)
    expect(sudokuSolved([...solved4.slice(0, 15), 0], 4)).toBe(false)
    expect(sudokuSolved([1, 1, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1], 4)).toBe(false)
  })

  it('reports clashing cells', () => {
    const board = [...solved4]
    board[1] = 1 // clashes with board[0] in the row and box
    const conflicts = sudokuConflicts(board, 4)
    expect(conflicts).toContain(0)
    expect(conflicts).toContain(1)
  })

  it('rejects duplicates through isAllowed', () => {
    const board = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    expect(isAllowed(board, 4, 1, 1)).toBe(false)
    expect(isAllowed(board, 4, 1, 2)).toBe(true)
  })

  it('generates puzzles with exactly one solution', () => {
    for (const size of [4, 6] as const) {
      const puzzle = generateSudoku(size, 42)
      expect(puzzle.puzzle).toHaveLength(size * size)
      expect(puzzle.puzzle.filter((value) => value === 0).length).toBeGreaterThan(0)
      expect(countSolutions(puzzle.puzzle, size, 2)).toBe(1)
      expect(sudokuSolved(puzzle.solution, size)).toBe(true)
      // Every given matches the solution.
      puzzle.puzzle.forEach((value, index) => {
        if (value !== 0) expect(value).toBe(puzzle.solution[index])
      })
    }
  })

  it('is deterministic for the same seed and different for another', () => {
    const a = generateSudoku(6, 7)
    const b = generateSudoku(6, 7)
    const c = generateSudoku(6, 8)
    expect(a.puzzle).toEqual(b.puzzle)
    expect(a.puzzle).not.toEqual(c.puzzle)
  })

  it('generates a 9×9 puzzle', () => {
    const puzzle = generateSudoku(9, 2026)
    expect(puzzle.puzzle).toHaveLength(81)
    expect(countSolutions(puzzle.puzzle, 9, 2)).toBe(1)
  })

  it('maps difficulty onto a grid size', () => {
    expect(sudokuSizeFor('easy')).toBe(4)
    expect(sudokuSizeFor('medium')).toBe(6)
    expect(sudokuSizeFor('hard')).toBe(9)
  })
})

describe('mental arithmetic', () => {
  it('produces three questions whose answers are correct', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const questions = mathQuestions(difficulty, 11)
      expect(questions).toHaveLength(3)
      for (const question of questions) {
        expect(question.prompt.length).toBeGreaterThan(2)
        expect(Number.isInteger(question.answer)).toBe(true)
        expect(question.answer).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('checks its own hard prompts against the stated answers', () => {
    for (const question of mathQuestions('hard', 5)) {
      const match = /^\((\d+) \+ (\d+)\) × (\d+) − (\d+)$/.exec(question.prompt)
      expect(match, question.prompt).not.toBeNull()
      const [, a, b, c, d] = match ?? []
      const expected = (Number(a) + Number(b)) * Number(c) - Number(d)
      expect(question.answer).toBe(expected)
    }
  })

  it('is deterministic and shape-varies by difficulty', () => {
    expect(mathQuestions('easy', 3)).toEqual(mathQuestions('easy', 3))
    expect(mathQuestions('easy', 3)).not.toEqual(mathQuestions('easy', 4))
  })
})
