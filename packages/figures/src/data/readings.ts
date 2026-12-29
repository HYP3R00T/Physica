export type Pair = [mass: number, length: number]

/** Readings in grams and centimetres. A spring that is straight, and a rubber band that isn't. */
export const SPRING: Pair[] = [
  [50, 14.1],
  [100, 15.9],
  [150, 17.9],
  [200, 20.1],
  [250, 22],
  [300, 24],
]
export const BAND: Pair[] = [
  [50, 13.6],
  [100, 16.5],
  [150, 18.7],
  [200, 20.5],
  [250, 21.7],
  [300, 22.6],
]
export const mean = (all: number[]) => all.reduce((sum, x) => sum + x, 0) / all.length
/** The line for which the squares of the distances add up to the least. */
export const fitted = (pairs: Pair[]) => {
  const x = mean(pairs.map(([x]) => x))
  const y = mean(pairs.map(([, y]) => y))
  const slope =
    pairs.reduce((sum, [a, b]) => sum + (a - x) * (b - y), 0) / pairs.reduce((sum, [a]) => sum + (a - x) ** 2, 0)
  return { slope, lift: y - slope * x }
}
export const squares = (pairs: Pair[], slope: number, lift: number) =>
  pairs.reduce((sum, [x, y]) => sum + (y - slope * x - lift) ** 2, 0)
