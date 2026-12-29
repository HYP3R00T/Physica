// A line drawn by hand, and what can be measured on it. Everything is in pixels and seconds.

export type Dot = { x: number; y: number; t: number }
/** A point of the line, with the distance along it from the start. */
export type Place = Dot & { s: number }
export type Stroke = {
  places: Place[]
  length: number
  time: number
  /** From its start to its end. `y` grows downwards, as on a screen. */
  dx: number
  dy: number
  middle: [x: number, y: number]
  width: number
  height: number
  /** How far its farthest point is from the middle. */
  reach: number
}

const GAP = 2
const between = (a: number, b: number, k: number) => a + (b - a) * k

/** Take the tremble out of a hand, then keep points at equal distances along the line. */
export function strokeOf(raw: Dot[], smooth: number): Stroke {
  const soft = raw.map((point, i) => {
    const reach = Math.min(smooth, i, raw.length - 1 - i)
    const near = raw.slice(i - reach, i + reach + 1)
    const mean = (key: "x" | "y") => near.reduce((sum, dot) => sum + dot[key], 0) / near.length
    return { x: mean("x"), y: mean("y"), t: point.t }
  })
  const start = soft[0].t
  const places: Place[] = [{ ...soft[0], t: 0, s: 0 }]
  let covered = 0
  let next = GAP
  for (let i = 1; i < soft.length; i += 1) {
    const [a, b] = [soft[i - 1], soft[i]]
    const far = Math.hypot(b.x - a.x, b.y - a.y)
    while (far > 0 && covered + far >= next) {
      const k = (next - covered) / far
      places.push({ x: between(a.x, b.x, k), y: between(a.y, b.y, k), t: between(a.t, b.t, k) - start, s: next })
      next += GAP
    }
    covered += far
  }
  const last = soft[soft.length - 1]
  const end = places[places.length - 1]
  if (covered > end.s + 0.01) places.push({ ...last, t: last.t - start, s: covered })
  else end.t = last.t - start

  const [a, z] = [places[0], places[places.length - 1]]
  const across = places.map(({ x }) => x)
  const down = places.map(({ y }) => y)
  const [left, right, top, bottom] = [Math.min(...across), Math.max(...across), Math.min(...down), Math.max(...down)]
  const middle: [number, number] = [(left + right) / 2, (top + bottom) / 2]
  return {
    places,
    length: z.s,
    time: z.t,
    dx: z.x - a.x,
    dy: z.y - a.y,
    middle,
    width: right - left,
    height: bottom - top,
    reach: Math.max(...places.map(({ x, y }) => Math.hypot(x - middle[0], y - middle[1]))),
  }
}

/** Where the pen was at a time, or after a distance. */
export function placeAt({ places }: Stroke, key: "t" | "s", value: number): Place {
  let low = 0
  let high = places.length - 1
  while (high - low > 1) {
    const half = (low + high) >> 1
    if (places[half][key] <= value) low = half
    else high = half
  }
  const [a, b] = [places[low], places[high]]
  const k = Math.max(0, Math.min(1, (value - a[key]) / (b[key] - a[key] || 1)))
  return { x: between(a.x, b.x, k), y: between(a.y, b.y, k), t: between(a.t, b.t, k), s: between(a.s, b.s, k) }
}

/** Walk dividers along it: each foot lands where the line first comes one step from the foot before. */
export function walk({ places }: Stroke, step: number) {
  const feet: { x: number; y: number }[] = [places[0]]
  let foot: { x: number; y: number } = places[0]
  let i = 1
  let from = 0
  while (i < places.length) {
    const [a, b] = [places[i - 1], places[i]]
    if (Math.hypot(b.x - foot.x, b.y - foot.y) < step) {
      i += 1
      from = 0
      continue
    }
    let [low, high] = [from, 1]
    for (let turn = 0; turn < 22; turn += 1) {
      const half = (low + high) / 2
      if (Math.hypot(between(a.x, b.x, half) - foot.x, between(a.y, b.y, half) - foot.y) < step) low = half
      else high = half
    }
    foot = { x: between(a.x, b.x, high), y: between(a.y, b.y, high) }
    feet.push(foot)
    from = high
  }
  const steps = feet.length - 1
  const end = places[places.length - 1]
  const rest = Math.hypot(end.x - foot.x, end.y - foot.y)
  if (rest > 0.5) feet.push(end)
  return { feet, steps, rest, length: steps * step + rest }
}

/** Where to cut it so that the two straight ways are together as long as they can be. */
export function widestCut({ places, length }: Stroke) {
  const [a, z] = [places[0], places[places.length - 1]]
  let best = 0.5
  let far = -1
  for (const { x, y, s } of places) {
    const both = Math.hypot(x - a.x, y - a.y) + Math.hypot(z.x - x, z.y - y)
    if (both > far) [far, best] = [both, s / length]
  }
  return best
}

/** Three lines for a reader who hasn't drawn one, inside a square of this half-width. */
const shapes: ((u: number) => [number, number])[] = [
  (u) => [-0.62 + 1.24 * u + 0.16 * Math.sin(6.3 * u), 0.42 * Math.sin(5.4 * u + 0.5) - 0.3 * u],
  (u) => [-0.6 + 1.2 * u, 0.5 * (1 - 4 * Math.abs(((u * 2.5 + 0.25) % 1) - 0.5))],
  (u) => [0.52 * Math.cos(0.6 + 6 * u) * (1 - 0.35 * u), 0.52 * Math.sin(0.6 + 6 * u)],
]
export const readyMade = (which: number, size: number): Dot[] =>
  Array.from({ length: 241 }, (_, i) => {
    const u = i / 240
    const [x, y] = shapes[which % shapes.length](u)
    return { x: x * size, y: y * size, t: 2.6 * (u - 0.11 * Math.sin(2 * Math.PI * u)) }
  })
