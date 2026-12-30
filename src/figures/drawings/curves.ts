// What the drawings of graphs share.
import { path, range, through } from "./ink.ts"
import type { Place } from "./vectors.ts"

export type At = (x: number, y: number) => Place

/** Where a point of the graph lands. The corner of the axes is at `left` and `bottom`. */
export const plane =
  (left: number, bottom: number, across: number, up: number): At =>
  (x, y) => [left + x * across, bottom - y * up]

export const curve = (at: At, f: (x: number) => number, from: number, to: number, steps = 80) =>
  through(
    range(0, steps).map((i) => {
      const x = from + ((to - from) * i) / steps
      return at(x, f(x))
    }),
  )

export const line = (...points: Place[]) => through(points)
export const axes = (at: At, x: number, y: number) => path(line(at(0, y), at(0, 0), at(x, 0)))

/** A short piece of the straight line with this slope, `reach` to each side. */
export const slope = (at: At, x: number, y: number, m: number, reach: number) =>
  line(at(x - reach, y - m * reach), at(x + reach, y + m * reach))
