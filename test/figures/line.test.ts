import { expect, test } from "vitest"
import { CM, DRAWN, placeAt, strokeOf, walk, widestCut } from "../../src/figures/line/stroke.ts"

/** Half a circle with a radius of 200, drawn at a steady speed in 2 seconds. */
const half = Array.from({ length: 401 }, (_, i) => {
  const angle = (i / 400) * Math.PI
  return { x: 200 * Math.cos(angle), y: 200 * Math.sin(angle), t: i / 200 }
})

test("a line has a length, a time and a way from start to end", () => {
  const stroke = strokeOf(half, 0)
  expect(stroke.length).toBeCloseTo(200 * Math.PI, 0)
  expect(stroke.time).toBeCloseTo(2)
  expect(Math.hypot(stroke.dx, stroke.dy)).toBeCloseTo(400, 1)
  expect(placeAt(stroke, "t", 1).s).toBeCloseTo(stroke.length / 2, 0)
})

test("dividers find less with a wide step, and the length itself with a small one", () => {
  const stroke = strokeOf(half, 0)
  expect(walk(stroke, 199.9).steps).toBe(3)
  expect(walk(stroke, 199.9).length).toBeCloseTo(600, -1)
  expect(walk(stroke, 5).length / stroke.length).toBeGreaterThan(0.999)
})

test("a straight line gains nothing from being cut", () => {
  const straight = strokeOf(
    [0, 1, 2, 3, 4].map((i) => ({ x: i * 50, y: 0, t: i })),
    0,
  )
  expect(walk(straight, 30).length).toBeCloseTo(200)
  expect(Math.hypot(straight.dx, straight.dy)).toBeCloseTo(straight.length)
})

test("the line of the note has the numbers that its text gives", () => {
  const cm = (pixels: number) => pixels / CM
  expect(cm(DRAWN.length)).toBeCloseTo(10, 2)
  expect(DRAWN.time).toBeCloseTo(4)
  expect(cm(Math.hypot(DRAWN.dx, DRAWN.dy))).toBeCloseTo(6.7, 1)
  expect(cm(walk(DRAWN, 0.5 * CM).length)).toBeGreaterThan(9.9)
  const cut = placeAt(DRAWN, "s", widestCut(DRAWN) * DRAWN.length)
  const [start, end] = [DRAWN.places[0], DRAWN.places[DRAWN.places.length - 1]]
  expect(cm(Math.hypot(cut.x - start.x, cut.y - start.y))).toBeCloseTo(5.7, 1)
  expect(cm(Math.hypot(end.x - cut.x, end.y - cut.y))).toBeCloseTo(2.2, 1)
  expect(cm(cut.s)).toBeCloseTo(7.7, 1)
})
