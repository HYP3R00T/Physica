import type { At } from "./sheet.ts"

/** Turns one line into another: every path is a list of the same number of places, each with how much of it shows. */
export function morph(...paths: [weight: number, path: At[]][]): At[] {
  const all = paths.reduce((sum, [weight]) => sum + weight, 0) || 1
  return paths[0][1].map((_, i) => [
    paths.reduce((sum, [weight, path]) => sum + weight * path[i][0], 0) / all,
    paths.reduce((sum, [weight, path]) => sum + weight * path[i][1], 0) / all,
  ])
}

const PLACES = 48
/** A line with enough places on it to turn into any other. */
export const along = (place: (k: number) => At): At[] => Array.from({ length: PLACES + 1 }, (_, i) => place(i / PLACES))
export const between = ([x1, y1]: At, [x2, y2]: At): At[] => along((k) => [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k])
