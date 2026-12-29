import { arrow, box, type Drawing, dot, panel, path, range, word } from "./ink.ts"

/** A line, a square and a cube whose sides hold n units. */
const shapes = (n: number, name: string) => {
  const [s, y, o] = [96, 130, 30]
  const cuts = range(1, n - 1)
    .filter((i) => i > 0 && i < n)
    .map((i) => (i / n) * s)
  const [line, square, cube] = [4, 144, 284]
  const [back, up] = [o, o * 0.8]
  return panel(
    430,
    214,
    box(square, y - s, s, s, "wash"),
    box(cube, y - s, s, s, "wash"),
    path(
      cuts
        .map((a) => {
          const k = a / s
          return [
            `M${square + a} ${y - s}v${s}M${square} ${y - a}h${s}`,
            `M${cube + a} ${y}v${-s}l${back} ${-up}M${cube} ${y - a}h${s}l${back} ${-up}`,
            `M${cube + k * back} ${y - s - k * up}h${s}v${s}`,
          ].join("")
        })
        .join(""),
      "faint",
    ),
    box(square, y - s, s, s),
    box(cube, y - s, s, s),
    path(`M${cube} ${y - s}l${back} ${-up}h${s}l${-back} ${up}M${cube + s} ${y}l${back} ${-up}v${-s}`),
    path(`M${line} ${y}h${s}`, "red"),
    path([0, ...cuts, s].map((a) => `M${line + a} ${y - 6}v12`).join("")),
    [line, square, cube].map((x, i) => word(String(n ** (i + 1)), x + s / 2, y + 36, "mid n")),
    word(name, 4, y + 76, "i q"),
  )
}

const X = (u: number) => 60 + u * 340
const Y = (t: number) => 262 - t * 104
/** Heights in metres, with the time a fall from each takes without air. */
const FALLS = [1, 3, 6, 10, 15, 20].map((h) => Math.sqrt(h / 9.8))

export const dimensions: Record<string, Drawing> = {
  ledge: {
    description: "A stone at the edge of a ledge of height h, and an arrow g pointing down.",
    panels: [
      panel(
        270,
        180,
        path("M2 34H112L106 168H2", "wash"),
        path("M2 34H112L106 168M2 168H262"),
        dot(172, 26, 8),
        path("M172 40V160", "thin dash"),
        path("M134 34V168M129 34h10M129 168h10", "red"),
        word("h", 144, 108, "i r"),
        arrow([226, 70], [226, 114]),
        word("g", 238, 98, "i"),
      ),
    ],
  },
  "line-square-cube": {
    description:
      "A line, a square and a cube, counted twice. With one large unit each of them holds 1. With a unit three times smaller they hold 3, 9 and 27.",
    wide: true,
    panels: [shapes(1, "one large unit"), shapes(3, "a unit three times smaller")],
  },
  "fall-times": {
    description:
      "A graph of the time of fall against the square root of h over g. Six dots lie on a straight line through zero with slope 1.41.",
    panels: [
      panel(
        660,
        330,
        path("M60 24V262H640"),
        [0.5, 1, 1.5].map((u) => path(`M${X(u)} 262v6`) + word(String(u), X(u), 290, "mid q")),
        [1, 2].map((t) => path(`M60 ${Y(t)}h-6`) + word(String(t), 46, Y(t) + 6, "end q")),
        path(`M60 262L${X(1.56)} ${Y(1.56 * Math.SQRT2)}`, "red"),
        FALLS.map((u) => dot(X(u), Y(u * Math.SQRT2))),
        word("time to fall, s", 72, 30, "i q"),
        word("√(h/g), s", 640, 324, "i q end"),
        word("slope 1.41", 388, 188, "r"),
      ),
    ],
  },
}
