// The shape of the line that runs down the home page. It is the record of a swinging weight, with time running down, and it
// changes where the story does: the swing dies into heat, heat into light, light into an atom's steps, and so on.

export type Course = {
  /** Where the weight hangs, and where the line ends. */
  start: number
  end: number
  /** Where each part of the story begins, from the top: swing, heat, light, atom, clock, two clocks, open. */
  parts: number[]
  /** The middle of the line, and how far it goes to each side, at a height. */
  middle: (y: number) => number
  reach: (y: number) => number
  /** How far the page moves during one swing there and back, and how fine the smaller waves are, 1 on a wide screen. */
  wave: number
  fine: number
}

const TAU = Math.PI * 2
/** From 0 at `a` to 1 at `b`, without corners. */
export const ease = (a: number, b: number, y: number) => {
  const t = Math.min(1, Math.max(0, (y - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const pick = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}
/** Something that looks like chance, and is the same on every visit. */
const chance = (y: number) => {
  const step = Math.floor(y)
  return (pick(step) + (pick(step + 1) - pick(step)) * ease(0, 1, y - step)) * 2 - 1
}
/** Where the atom sits, one after another. It starts and ends in the middle. */
const LEVELS = [0, 0.15, -0.35, 0.8, -0.9, 0.15, 0.8, 0]

export function traceOf({ start, parts, middle, reach, wave, fine }: Course) {
  const [, heat, light, atom, clock, two, open] = parts
  const blend = 60 * fine + 20

  /** How much of the swing is left at a height. */
  const swing = (y: number) =>
    y >= light
      ? 0
      : Math.exp(-Math.max(0, y - heat - 20) / ((light - heat) * 0.24)) * (1 - ease(light - 160, light - 20, y))

  /** What the line does besides swinging, as a share of its reach. */
  const rest = (y: number) => {
    if (y < heat) return 0
    if (y < atom) {
      const warm = ease(heat + (light - heat) * 0.3, light, y) * (1 - ease(light + blend, light + 4 * blend, y))
      const lit = ease(light + blend, light + 4 * blend, y) * (1 - ease(atom - blend, atom, y))
      const packet = Math.sin(((y - light) / (150 * fine + 20)) * Math.PI) ** 2
      return (
        0.34 * warm * (chance(y / (7 * fine + 1)) + 0.6 * chance(y / 3 + 90)) +
        0.62 * lit * packet * Math.sin((TAU * y) / (22 * fine + 3))
      )
    }
    if (y < clock) {
      const at = ((y - atom) / (clock - atom)) * (LEVELS.length - 1)
      const step = Math.floor(at)
      return LEVELS[step] + (LEVELS[step + 1] - LEVELS[step]) * ease(0.94, 1, at - step)
    }
    if (y < two)
      return (
        0.6 *
        ease(clock, clock + 30, y) *
        (1 - ease(two - 40, two, y)) *
        Math.sin((TAU * (y - clock)) / (10 * fine + 3))
      )
    return 0
  }

  return {
    /** The line at a height, `time` seconds after the start. Only the swing moves: the weight crosses once a second. */
    at: (y: number, time = 0) =>
      middle(y) + reach(y) * (swing(y) * Math.cos((TAU * (y - start)) / wave - Math.PI * time) + rest(y)),
    /** Two clocks that start together and drift apart. The one on the right is higher up, so it runs faster. */
    pair: (y: number, side: -1 | 1) => {
      const apart = ease(two, two + 90, y) * (1 - ease(open - 120, open - 10, y))
      const length = (side > 0 ? 24 : 26.5) * (fine < 1 ? 0.6 : 1)
      return middle(y) + reach(y) * apart * (side * 0.52 + 0.34 * Math.sin((TAU * (y - two)) / length))
    },
  }
}

/** The last stretch, which breaks up and stops: pairs of a start and an end. */
export function breaks(from: number, to: number) {
  const pieces: [from: number, to: number][] = []
  let at = from
  for (const [on, off] of [
    [0.3, 0.03],
    [0.14, 0.05],
    [0.09, 0.06],
    [0.05, 0.06],
    [0.025, 0.05],
    [0.01, 0],
  ]) {
    pieces.push([at, at + on * (to - from)])
    at += (on + off) * (to - from)
  }
  return pieces
}
