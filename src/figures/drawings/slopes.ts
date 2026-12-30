// Drawings for the notes on derivatives and the rules for finding them.
import { type At, axes, curve, line, plane, slope } from "./curves.ts"
import { arrow, box, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

const { PI, cos, sin, sqrt } = Math

/** A car that has gone t² metres after t seconds. */
const chords = () => {
  const at = plane(76, 290, 122, 15)
  return panel(
    660,
    355,
    axes(at, 4.6, 17.6),
    [0, 1, 2].map((t) => {
      const mean = (9 - t * t) / (3 - t)
      return path(line(at(t, t * t), at(4.2, 9 + 1.2 * mean)), "blue") + dot(...at(t, t * t))
    }),
    path(
      curve(at, (t) => t * t, 0, 3.75),
      "strong",
    ),
    path(line(at(1.6, 0.6), at(4.35, 17.1)), "red"),
    dot(...at(3, 9), 5.5),
    [1, 2, 3, 4].map((t) => path(`M${at(t, 0).join(" ")}v6`) + word(String(t), at(t, 0)[0], 316, "mid q")),
    word("9", 64, at(0, 9)[1] + 6, "end q"),
    word("distance, m", 90, 30, "i q"),
    word("time, s", 640, 351, "i q end"),
  )
}

type Row = { name: string; f: (t: number) => number; low: number; high: number; look: string }
/** Graphs one above the other, over the same time, with a dashed line through all of them. */
const stacked = (rows: Row[], end: number, mark: number, below: string) => {
  const [high, apart, left, width] = [84, 112, 190, 440]
  const bottom = 14 + rows.length * apart
  const X = left + (mark / end) * width
  return panel(
    660,
    bottom + 18,
    path(`M${X} 10V${bottom - 12}`, "faint dash"),
    rows.map(({ name, f, low, high: top, look }, i) => {
      const unit = high / (top - low)
      const at = plane(left, 14 + i * apart + top * unit, width / end, unit)
      return [
        path(`M${left} ${14 + i * apart}v${high}`),
        path(line(at(0, 0), at(end * 1.02, 0))),
        path(curve(at, f, 0, end), look),
        dot(...at(mark, f(mark))),
        word(name, left - 20, 14 + i * apart + high / 2 + 6, "end"),
      ].join("")
    }),
    word(below, left + width, bottom + 10, "i q end"),
  )
}

/** A picture on a screen, 4 cm by 3 cm, and what half a second adds. */
const growing = () => {
  const cm = 62
  const [w, h, more, taller] = [4 * cm, 3 * cm, cm, cm / 2]
  const [x, y] = [170, 86]
  return panel(
    660,
    316,
    box(x, y, w, h, "wash"),
    box(x + w, y, more, h, "blue"),
    box(x, y - taller, w, taller, "red"),
    box(x + w, y - taller, more, taller, "dash"),
    word("u", x + w / 2, y + h + 28, "i mid"),
    word("v", x - 16, y + h / 2 + 6, "i end"),
    word("v Δu", x + w + more + 14, y + h / 2 + 6, "i b"),
    word("u Δv", x + w / 2, y - taller - 14, "i r mid"),
    word("Δu Δv", x + w + more + 14, y - taller / 2 + 4, "i"),
  )
}

const sineSlope = () => {
  const [above, below]: At[] = [plane(60, 90, 90, 60), plane(60, 250, 90, 60)]
  const marks = [0, PI / 2, PI, (3 * PI) / 2, 2 * PI]
  return panel(
    660,
    344,
    [above, below].map((at) => path(line(at(0, 1.15), at(0, -1.15)) + line(at(0, 0), at(6.5, 0)), "faint")),
    marks.map((x) => path(line(above(x, sin(x)), below(x, cos(x))), "faint dash")),
    path(curve(above, sin, 0, 2 * PI), "strong"),
    marks.map((x) => path(slope(above, x, sin(x), cos(x), 0.42 / sqrt(1 + cos(x) ** 2 / 2)), "red")),
    path(curve(below, cos, 0, 2 * PI), "red"),
    marks.map((x) => dot(...above(x, sin(x))) + dot(...below(x, cos(x)))),
    word("sin x", above(2.3, 0)[0], above(0, 1)[1], ""),
    word("its slope", below(2.1, 0)[0], below(0, 0.6)[1], "r"),
    [
      ["π", PI],
      ["2π", 2 * PI],
    ].map(([name, x]) => word(String(name), below(Number(x), 0)[0] + 10, 338, "mid q")),
  )
}

const letGo = () => {
  const at = plane(250, 176, 28, 28)
  const [hand, stone] = [at(0, 0), at(3, 4)]
  return panel(
    660,
    340,
    `<circle cx="${hand[0]}" cy="${hand[1]}" r="140"/>`,
    path(line(hand, stone), "blue"),
    arrow(stone, at(3 + 6.4, 4 - 4.8), "red"),
    dot(...hand),
    dot(...stone, 6),
    word("(3, 4)", stone[0] + 14, stone[1] - 10),
    word("hand", hand[0] - 14, hand[1] + 6, "end"),
    word("after letting go", at(7, 0)[0] + 20, at(0, 2)[1] - 14, "r"),
  )
}

const mirror = () => {
  const at = plane(190, 300, 56, 56)
  return panel(
    660,
    330,
    axes(at, 5.3, 5.1),
    path(line(at(0, 0), at(5, 5)), "faint dash"),
    path(
      curve(at, (x) => x * x, 0, 2.24),
      "strong",
    ),
    path(curve(at, sqrt, 0, 5.1, 200), "strong"),
    path(slope(at, 2, 4, 4, 0.27), "red"),
    path(slope(at, 4, 2, 1 / 4, 1.1), "red"),
    dot(...at(2, 4)),
    dot(...at(4, 2)),
    word("slope 4", at(2, 4)[0] - 18, at(2, 4)[1] + 6, "end"),
    word("slope ¼", at(4, 2)[0] - 20, at(4, 2)[1] + 36, ""),
  )
}

const valve = () => {
  const at = plane(94, 200, 75, 75)
  const t = PI / 2
  const place = at(t - sin(t), 1 - cos(t))
  return panel(
    660,
    236,
    path("M20 200H640"),
    `<circle class="faint" cx="${at(t, 0)[0]}" cy="${at(0, 1)[1]}" r="75"/>`,
    path(line(at(t, 1), place), "faint"),
    path(through(range(0, 80).map((i) => at((i * PI) / 40 - sin((i * PI) / 40), 1 - cos((i * PI) / 40)))), "strong"),
    path(slope(at, t - 1, 1, 1, 0.62), "red"),
    dot(...place, 5.5),
    dot(...at(0, 0)),
    dot(...at(2 * PI, 0)),
    word("slope 1", place[0] - 22, place[1] - 22, "r end"),
  )
}

export const slopes: Record<string, Drawing> = {
  chords: {
    description:
      "Distance against time for a car that has gone 1, 4 and 9 metres after 1, 2 and 3 seconds. Three straight lines join the points at 0, 1 and 2 seconds to the point at 3 seconds, each steeper than the last. A fourth line touches the curve at 3 seconds and is steeper still.",
    panels: [chords()],
  },
  "bus-ride": {
    description:
      "Position, velocity and acceleration of a bus between two stops, one above the other. The position rises slowly, then fast, then slowly. The velocity is a hill with its top halfway. The acceleration falls in a straight line and is zero halfway.",
    panels: [
      stacked(
        [
          { name: "position", f: (t) => 3 * t * t - 2 * t ** 3, low: 0, high: 1, look: "strong" },
          { name: "velocity", f: (t) => 6 * t - 6 * t * t, low: 0, high: 1.5, look: "red" },
          { name: "acceleration", f: (t) => 6 - 12 * t, low: -6, high: 6, look: "blue" },
        ],
        1,
        0.5,
        "time",
      ),
    ],
  },
  "up-and-down": {
    description:
      "Height, velocity and acceleration of a stone thrown straight up, one above the other. The height is an arch. The velocity falls in a straight line and is zero at the top of the arch. The acceleration is a level line below zero.",
    panels: [
      stacked(
        [
          { name: "height", f: (t) => 20 * t - 4.9 * t * t, low: 0, high: 21, look: "strong" },
          { name: "velocity", f: (t) => 20 - 9.8 * t, low: -20, high: 20, look: "red" },
          { name: "acceleration", f: () => -9.8, low: -14, high: 6, look: "blue" },
        ],
        20 / 4.9,
        20 / 9.8,
        "time",
      ),
    ],
  },
  "growing-picture": {
    description:
      "A rectangle with sides u and v that has grown a little. A strip v times Δu was added at the side, a strip u times Δv along the top, and a small rectangle Δu times Δv in the corner.",
    panels: [growing()],
  },
  "sine-slope": {
    description:
      "The sine curve, with a short straight line showing its slope at five places. Below it, those slopes as a curve of their own: 1 at zero, 0 at the top, −1 at π, 0 at the bottom and 1 at 2π.",
    panels: [sineSlope()],
  },
  "let-go": {
    description:
      "A circle seen from above, with a hand at its centre and a stone on it at (3, 4). A line joins the hand and the stone. An arrow leaves the stone at a right angle to that line.",
    panels: [letGo()],
  },
  "mirror-slopes": {
    description:
      "The curves of x squared and of the square root of x, which mirror each other in a slanting dashed line. At (2, 4) the first has slope 4. At (4, 2) the second has slope one quarter.",
    panels: [mirror()],
  },
  "rolling-valve": {
    description:
      "The path of a point on the rim of a rolling wheel: one arch from the road back to the road. A wheel that has made a quarter of a turn is drawn, and the slope of the path there is 1.",
    panels: [valve()],
  },
}
