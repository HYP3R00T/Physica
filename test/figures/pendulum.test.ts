import { expect, test } from "vitest"
import { angleAt, EARTH, MOON, period, smallPeriod } from "../../src/figures/pendulum/physics.ts"

const radians = (degrees: number) => (degrees * Math.PI) / 180
const swing = (length: number, angle: number, gravity = EARTH) => period(length, radians(angle), gravity)

test("the rule gives the lesson's periods", () => {
  for (const [length, time] of [
    [0.25, 1],
    [1, 2],
    [4, 4],
    [9, 6],
  ]) {
    expect(smallPeriod(length, EARTH)).toBeCloseTo(time, 1)
  }
  expect(smallPeriod(2.5, EARTH)).toBeCloseTo(3.2, 1)
  expect(smallPeriod(2.5, MOON)).toBeCloseTo(7.8, 1)
})

test("wide swings take longer than the rule says, by the lesson's amounts", () => {
  for (const [angle, late] of [
    [10, 0.2],
    [30, 1.7],
    [60, 7.3],
    [90, 18],
  ]) {
    expect((swing(1, angle) / smallPeriod(1, EARTH) - 1) * 100).toBeCloseTo(late, angle === 90 ? 0 : 1)
  }
})

/** Follow the pull of gravity in tiny steps, with none of the formulas the figure uses. */
const simulate = (length: number, from: number, until: number) => {
  const step = 1e-4
  let [angle, speed] = [from, 0]
  for (let time = 0; time < until; time += step) {
    speed -= (EARTH / length) * Math.sin(angle) * step
    angle += speed * step
  }
  return angle
}

test.each([8, 25, 60, 90])("a swing from %i° moves as gravity makes it move", (degrees) => {
  const from = radians(degrees)
  for (const time of [0.3, 0.9, 1.7, 2.6]) {
    expect(angleAt(time, 1, from, EARTH)).toBeCloseTo(simulate(1, from, time), 2)
  }
})
