import { CM, DRAWN, placeAt, widestCut } from "../line/stroke.ts"
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

type Place = [number, number]
/** The line of the note, turned and put somewhere, with this many pixels to a centimetre. */
const placed = (scale: number, x: number, y: number, turn = 0) => {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  return (p: { x: number; y: number }): Place => {
    const [u, v] = [((p.x - DRAWN.middle[0]) / CM) * scale, ((p.y - DRAWN.middle[1]) / CM) * scale]
    return [x + u * cos - v * sin, y + u * sin + v * cos]
  }
}
const ends = (at: (p: { x: number; y: number }) => Place) => [
  at(DRAWN.places[0]),
  at(DRAWN.places[DRAWN.places.length - 1]),
]

const plain = placed(38, 135, 100)
const timed = placed(38, 135, 100)
/** Turned until its end lies below its start. */
export const TURN = (40 * Math.PI) / 180
export const parts = (turn: number) => {
  const [x, y] = [DRAWN.dx / CM, -DRAWN.dy / CM]
  return [x * Math.cos(turn) + y * Math.sin(turn), y * Math.cos(turn) - x * Math.sin(turn)]
}

const displaced = (turn: number) => {
  const at = placed(40, 165, 140, turn)
  const [a, z] = ends(at)
  const [x, y] = parts(turn).map((part) => part.toFixed(1).replace("-", "−"))
  const low = z[1] > a[1]
  return panel(
    430,
    270,
    path(through(DRAWN.places.filter((_, i) => i % 8 === 0).map(at)), "red"),
    path(through([a, [z[0], a[1]]]), "blue dash"),
    path(through([[z[0], a[1]], z]), "blue dash"),
    arrow(a, z, "strong"),
    word(`Δx = ${x} cm`, a[0] + (z[0] - a[0]) * (low ? 0.28 : 0.74), a[1] + (low ? -14 : 24), "b mid"),
    word(`Δy = ${y} cm`, z[0] + 10, (a[1] + z[1]) / 2 + 5, "b"),
  )
}

const cut = () => {
  const at = placed(38, 128, 112)
  const [a, z] = ends(at)
  const knot = at(placeAt(DRAWN, "s", widestCut(DRAWN) * DRAWN.length))
  return panel(
    270,
    214,
    path(through(DRAWN.places.filter((_, i) => i % 8 === 0).map(at)), "faint"),
    arrow(a, knot, "blue"),
    arrow(knot, z, "blue"),
    arrow(a, z, "red"),
    word("a", (a[0] + knot[0]) / 2 - 12, (a[1] + knot[1]) / 2 - 6, "b bold end"),
    word("b", (knot[0] + z[0]) / 2 + 4, (knot[1] + z[1]) / 2 - 12, "b bold"),
    word("Δr", (a[0] + z[0]) / 2 + 26, (a[1] + z[1]) / 2 + 16, "r bold"),
  )
}

export const quantities: Record<string, Drawing> = {
  "bent-line": {
    description: "A bent red line on an empty page.",
    panels: [
      panel(
        270,
        200,
        path(through(DRAWN.places.filter((_, i) => i % 8 === 0).map(plain)), "red"),
        ...ends(plain).map(([x, y]) => dot(x, y)),
      ),
    ],
  },
  "line-in-time": {
    description:
      "The same line, with a dot for every quarter of a second. The dots crowd together at both ends and spread out in the middle.",
    panels: [
      panel(
        270,
        200,
        path(through(DRAWN.places.filter((_, i) => i % 8 === 0).map(timed)), "faint"),
        range(0, 4, 0.25).map((t) => dot(...timed(placeAt(DRAWN, "t", t)), 4)),
      ),
    ],
  },
  displacement: {
    description:
      "The line twice, the second time turned. In both an arrow goes straight from its start to its end. Before the turn the arrow reaches 5.9 cm across and 3.1 cm up. After it, 6.6 cm across and 1.4 cm down.",
    wide: true,
    panels: [displaced(0), displaced(TURN)],
  },
  "tip-to-tail": {
    description:
      "The line is cut in two. Arrow a goes from its start to the cut, and arrow b from the cut to its end. A third arrow goes straight from start to end.",
    panels: [cut()],
  },
}
