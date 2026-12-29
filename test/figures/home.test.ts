import { expect, test } from "vitest"
import { breaks, traceOf } from "../../src/figures/home/trace.ts"

const parts = [600, 1000, 1800, 2600, 3400, 4200, 5000]
const { at, pair } = traceOf({
  start: 400,
  end: 5700,
  parts,
  middle: () => 500,
  reach: () => 100,
  wave: 210,
  fine: 1,
})

test("the weight crosses from one side to the other in one second", () => {
  expect(at(400, 0)).toBeCloseTo(600, 6)
  expect(at(400, 1)).toBeCloseTo(400, 6)
  expect(at(400, 2)).toBeCloseTo(600, 6)
})

test("the line is in one piece where one part of the story gives way to the next", () => {
  for (const y of parts.slice(1, 6)) expect(Math.abs(at(y - 0.01) - at(y + 0.01))).toBeLessThan(1)
  for (const side of [-1, 1] as const) {
    expect(pair(parts[5], side)).toBeCloseTo(at(parts[5]), 6)
    expect(pair(parts[6], side)).toBeCloseTo(500, 6)
  }
})

test("the swing dies away, and only the swing moves", () => {
  expect(at(1800, 0)).toBeCloseTo(at(1800, 0.5), 6)
  expect(at(3000, 0)).toBe(at(3000, 0.5))
})

test("the higher clock gets ahead of the other", () => {
  const swings = (side: -1 | 1) => {
    let count = 0
    const centre = 500 + side * 52
    for (let y = 4300; y < 4850; y++) if (pair(y, side) < centre && pair(y + 1, side) >= centre) count++
    return count
  }
  expect(swings(1)).toBeGreaterThan(swings(-1))
})

test("the end breaks into shorter and shorter pieces, and stops in time", () => {
  const pieces = breaks(5000, 5700)
  const lengths = pieces.map(([from, to]) => to - from)
  expect(lengths).toEqual([...lengths].sort((a, b) => b - a))
  expect(pieces.at(-1)?.[1]).toBeLessThan(5700)
})
