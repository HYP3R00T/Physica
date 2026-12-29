import { lerp, TAU } from "../kit/pen.ts"

export const EARTH = 9.81
export const MOON = 1.62

/** The rule for small swings: T = 2π√(ℓ/g). */
export const smallPeriod = (length: number, gravity = EARTH) => TAU * Math.sqrt(length / gravity)

/** The true period for a swing of any size: the small one divided by the arithmetic-geometric mean of 1 and cos(θ₀/2). */
export const period = (length: number, angle: number, gravity = EARTH) => {
  let a = 1
  let b = Math.cos(angle / 2)
  for (let i = 0; i < 8; i += 1) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]
  return smallPeriod(length, gravity) / a
}

const STEPS = 480
const tables = new Map<number, number[]>()

/** One full swing of θ″ = −(g/ℓ) sin θ from rest at `angle`, by fourth-order Runge–Kutta. */
const swing = (angle: number) => {
  const known = tables.get(angle)
  if (known) return known
  const step = period(1, angle, 1) / STEPS
  const pull = (theta: number) => -Math.sin(theta)
  const table: number[] = []
  let theta = angle
  let speed = 0
  for (let i = 0; i <= STEPS; i += 1) {
    table.push(theta)
    const k1 = speed
    const l1 = pull(theta)
    const k2 = speed + (step / 2) * l1
    const l2 = pull(theta + (step / 2) * k1)
    const k3 = speed + (step / 2) * l2
    const l3 = pull(theta + (step / 2) * k2)
    const k4 = speed + step * l3
    const l4 = pull(theta + step * k3)
    theta += (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4)
    speed += (step / 6) * (l1 + 2 * l2 + 2 * l3 + l4)
  }
  if (tables.size > 40) tables.clear()
  tables.set(angle, table)
  return table
}

/** The angle, in radians, `time` seconds after letting go from `angle`. */
export const angleAt = (time: number, length: number, angle: number, gravity = EARTH) => {
  const table = swing(angle)
  const turns = time / period(length, angle, gravity)
  const place = (turns - Math.floor(turns)) * STEPS
  const i = Math.floor(place)
  return lerp(table[i], table[Math.min(STEPS, i + 1)], place - i)
}
