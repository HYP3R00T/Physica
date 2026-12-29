// Short ways to write a still drawing as SVG. The page gives each class its colour and thickness, in packages/theme/note.css.

type Place = readonly [x: number, y: number]
export type Drawing = {
  /** What it shows, for agents and for people who can't see it. */
  description: string
  /** Several stand side by side, and one above the other on a phone. */
  panels: string[]
  /** It may use the margin too. */
  wide?: boolean
}

const round = (value: number) => Math.round(value * 10) / 10
/** A path through these points. */
export const through = (points: Place[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`).join("")
export const path = (d: string, look = "") => `<path class="${look}" d="${d}"/>`
export const dot = (x: number, y: number, r = 4.5, look = "fill") =>
  `<circle class="${look}" cx="${round(x)}" cy="${round(y)}" r="${r}"/>`
export const box = (x: number, y: number, width: number, height: number, look = "") =>
  `<rect class="${look}" x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}"/>`
/** Words. `look` may hold `i` for italic, `q` for quiet, `n` for a large number, a colour, and `mid` or `end`. */
export const word = (text: string, x: number, y: number, look = "") =>
  `<text class="${look}" x="${round(x)}" y="${round(y)}">${text}</text>`
/** A straight arrow. */
export const arrow = ([x1, y1]: Place, [x2, y2]: Place, look = "") => {
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [u, v] = [(x2 - x1) / long, (y2 - y1) / long]
  const wing = (side: number): Place => [x2 - u * 11 - v * side * 5, y2 - v * 11 + u * side * 5]
  const head = through([wing(1), [x2, y2], wing(-1)])
  return path(
    through([
      [x1, y1],
      [x2, y2],
    ]) + head,
    look,
  )
}

/** One panel. A drawing of the full text width needs larger words on a phone, where it shrinks most. */
export const panel = (width: number, height: number, ...parts: (string | string[])[]) =>
  `<svg${width > 500 ? ' class="big"' : ""} viewBox="0 0 ${width} ${height}" aria-hidden="true">${parts.flat().join("")}</svg>`

export const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)
