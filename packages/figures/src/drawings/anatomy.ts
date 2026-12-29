import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

/** Metres fallen after some seconds, without air. */
const fallen = (t: number) => 4.9 * t * t

const drop = () => {
  const down = (t: number) => 26 + fallen(t) * 9
  return panel(
    270,
    226,
    [0, 0.5, 1, 1.5, 2].flatMap((t) => [
      dot(130, down(t), 6, t ? "fill" : "fill-red"),
      t ? word(`${t} s`, 106, down(t) + 5, "q end") : "",
      t ? word(`${fallen(t).toFixed(1)} m`, 154, down(t) + 5) : "",
    ]),
  )
}

const graph = () => {
  const X = (t: number) => 60 + t * 250
  const Y = (s: number) => 280 - s * 12
  return panel(
    660,
    352,
    path("M60 22V280H640"),
    [1, 2].map((t) => path(`M${X(t)} 280v6`) + word(String(t), X(t), 310, "mid q")),
    [5, 10, 15, 20].map((s) => path(`M60 ${Y(s)}h-6`) + (s % 10 ? "" : word(String(s), 46, Y(s) + 6, "end q"))),
    path(through(range(0, 2.1, 0.05).map((t): [number, number] => [X(t), Y(fallen(t))])), "red"),
    [0.5, 1, 1.5, 2].map((t) => dot(X(t), Y(fallen(t)), 5)),
    word("distance fallen, m", 74, 32, "i q"),
    word("time, s", 640, 346, "i q end"),
  )
}

const STOPS: [name: string, x: number, y: number][] = [
  ["phenomenon", 330, 44],
  ["quantities", 550, 130],
  ["law", 550, 270],
  ["theory", 330, 356],
  ["model", 110, 270],
  ["experiment", 110, 130],
]
/** Arrows from the edge of one word towards the edge of the next. */
const WAYS: [number, number, number, number][] = [
  [424, 62, 494, 96],
  [550, 152, 550, 236],
  [506, 282, 402, 334],
  [260, 336, 160, 286],
  [110, 238, 110, 152],
  [166, 96, 236, 62],
]
const loop = () =>
  panel(
    660,
    390,
    STOPS.map(([name, x, y]) => word(name, x, y, "mid n")),
    WAYS.map(([a, b, c, d]) => arrow([a, b], [c, d], "red")),
    word("concepts and principles", 330, 188, "mid i q"),
    word("are used all the way round", 330, 226, "mid i q"),
  )

export const anatomy: Record<string, Drawing> = {
  "falling-ball": {
    description:
      "A ball falls, drawn every half second. After half a second it has fallen 1.2 m, after one 4.9 m, after one and a half 11.0 m and after two 19.6 m. The gaps grow.",
    panels: [drop()],
  },
  "fall-law": {
    description:
      "A graph of distance fallen against time. Four dots, at 1.2, 4.9, 11.0 and 19.6 metres, lie on a curve that starts flat and gets steeper.",
    panels: [graph()],
  },
  "the-loop": {
    description:
      "Six words in a ring, joined by arrows: phenomenon, quantities, law, theory, model, experiment, and back to phenomenon. In the middle it says that concepts and principles are used all the way round.",
    panels: [loop()],
  },
}
