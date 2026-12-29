import { expect, test } from "vitest"
import { bend, meet, refractiveIndex } from "../src/home/light.ts"
import { CIRCLE, distance, reach, sweep, TOP, throwAt } from "../src/home/throw.ts"

test("a ball at the top of the mountain needs 7.3 km a second to go round", () => {
  expect(CIRCLE).toBeCloseTo(7.31, 2)
  const round = throwAt(1)
  expect(round.lands).toBeUndefined()
  for (const [x, y] of round.path) expect(Math.hypot(x, y)).toBeCloseTo(TOP, 6)
})

test("a harder throw lands farther away, and each path ends on the ground", () => {
  const throws = [0.05, 0.2, 0.4, 0.6, 0.8].map(throwAt)
  const far = throws.map(({ lands = Number.NaN }) => distance(lands))
  expect(far).toEqual([...far].sort((a, b) => a - b))
  for (const { path } of throws) {
    expect(Math.hypot(...(path.at(-1) ?? [0, 0]))).toBeCloseTo(1, 6)
    expect(Math.hypot(...path[0])).toBeCloseTo(TOP, 6)
  }
})

test("the ball obeys gravity: its energy stays the same all along the path", () => {
  // In these units the Earth pulls with strength 1, so a circle at distance r has speed √(1/r).
  const push = 0.6
  const energy = (angle: number) => {
    const step = 1e-5
    const pace = sweep(push, angle)
    const outward = ((reach(push, angle + step) - reach(push, angle - step)) / (2 * step)) * pace
    return (outward ** 2 + (reach(push, angle) * pace) ** 2) / 2 - 1 / reach(push, angle)
  }
  for (const angle of [0.3, 0.8, 1.4]) expect(energy(angle)).toBeCloseTo(energy(0), 6)
})

test("the glass matches its maker's numbers", () => {
  // Schott lists N-SF10 at 1.7283 for yellow light, with an Abbe number of 28.5: how little it spreads the colours.
  const [yellow, blue, red] = [0.5875618, 0.4861327, 0.6562725].map(refractiveIndex)
  expect(yellow).toBeCloseTo(1.7283, 3)
  expect((yellow - 1) / (blue - red)).toBeCloseTo(28.5, 1)
})

test("light bends by the law of refraction, and stays inside when it meets the surface too flatly", () => {
  const angle = 0.5
  const out = bend([Math.sin(angle), Math.cos(angle)], [0, 1], 1 / 1.5)
  expect(out?.[0]).toBeCloseTo(Math.sin(angle) / 1.5, 9)
  expect(Math.hypot(...(out ?? [0, 0]))).toBeCloseTo(1, 9)
  expect(bend([Math.sin(1), Math.cos(1)], [0, 1], 1.5)).toBeUndefined()
  expect(meet([0, 0], [1, 0], [2, -1], [2, 1])?.spot).toEqual([2, 0])
  expect(meet([0, 0], [1, 0], [2, 1], [2, 3])).toBeUndefined()
})
