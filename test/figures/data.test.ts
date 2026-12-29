import { expect, test } from "vitest"
import { BAND, fitted, SPRING, squares } from "../../src/figures/data/readings.ts"

test("the spring's best line is the one the note prints", () => {
  const { slope, lift } = fitted(SPRING)
  expect(slope).toBeCloseTo(0.04, 6)
  expect(lift).toBeCloseTo(12, 6)
  for (const [a, b] of [
    [0.041, 12],
    [0.039, 12],
    [0.04, 12.1],
    [0.04, 11.9],
  ])
    expect(squares(SPRING, a, b)).toBeGreaterThan(squares(SPRING, slope, lift))
})

test("the rubber band leaves an arch and the spring doesn't", () => {
  const signs = (pairs: typeof SPRING) => {
    const { slope, lift } = fitted(pairs)
    return pairs.map(([x, y]) => Math.sign(Number((y - slope * x - lift).toFixed(3))))
  }
  expect(signs(BAND)).toEqual([-1, 1, 1, 1, 1, -1])
  expect(new Set(signs(SPRING))).toEqual(new Set([1, -1, 0]))
})
