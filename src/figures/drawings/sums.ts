// Drawings for the notes on integrals and on ways to work them out.
import { type At, axes, curve, line, plane } from "./curves.ts"
import { box, type Drawing, dot, panel, path, range, word } from "./ink.ts"

const { PI, exp, sin, sqrt } = Math

/** The area between a curve and the axis. */
export const under = (at: At, f: (x: number) => number, from: number, to: number, look = "wash") =>
  path(`${curve(at, f, from, to)}L${at(to, 0).join(" ")}L${at(from, 0).join(" ")}Z`, look)

const shifted = () => {
  const at = plane(80, 280, 150, 14)
  return panel(
    660,
    334,
    axes(at, 3.7, 19),
    [0, 3, 6].map((c) =>
      path(
        curve(at, (t) => t * t + c, 0, 3.4),
        c ? "blue" : "strong",
      ),
    ),
    [0, 3, 6].map((c) => path(line(at(1.6, 4 + c - 1.6), at(2.4, 4 + c + 1.6)), "red") + dot(...at(2, 4 + c))),
    path(line(at(2, 0), at(2, 10)), "faint dash"),
    [0, 3, 6].map((c) => word(String(c), 66, at(0, c)[1] + 6, "end q")),
    word("position, m", 94, 24, "i q"),
    word("time", 640, 310, "i q end"),
  )
}

/** A car whose speed is 2t, cut into equal pieces of time. */
const bars = (pieces: number, name: string) => {
  const at = plane(50, 220, 110, 31)
  const wide = 3 / pieces
  return panel(
    430,
    262,
    range(0, pieces - 1).map((i) => {
      const [x, low] = at(i * wide, 2 * i * wide)
      const [, high] = at(0, 2 * (i + 1) * wide)
      const width = wide * 110
      return box(x, low, width, 220 - low, "wash") + box(x, high, width, 220 - high, "blue")
    }),
    axes(at, 3.25, 6.5),
    path(line(at(0, 0), at(3, 6)), "red"),
    word(name, 64, 24, "i q"),
    word("3 s", at(3, 0)[0], 248, "mid q"),
  )
}

const plusMinus = () => {
  const at = plane(60, 160, 92, 100)
  const f = (x: number) => 1.15 * sin(x) * (1 - x / 14)
  return panel(
    660,
    290,
    under(at, f, 0, PI),
    under(at, f, PI, 2 * PI, "veil"),
    path(line(at(0, -1.15), at(0, 1.3)) + line(at(0, 0), at(6.45, 0))),
    path(curve(at, f, 0, 2 * PI), "strong"),
    word("+", at(PI / 2, 0)[0], at(0, 0.4)[1], "n mid"),
    word("−", at(1.5 * PI, 0)[0], at(0, -0.42)[1] + 10, "n mid"),
    word("a", at(0, 0)[0] - 12, at(0, 0)[1] + 6, "i end"),
    word("b", at(2 * PI, 0)[0] + 4, at(0, 0)[1] + 30, "i mid"),
  )
}

const lastStrip = () => {
  const at = plane(80, 260, 120, 60)
  const f = (x: number) => 1.6 + 0.9 * sin(x * 0.9)
  const [x, h] = [2.7, 0.35]
  return panel(
    660,
    306,
    under(at, f, 0.4, x),
    under(at, f, x, x + h, "red"),
    axes(at, 4.6, 3.6),
    path(curve(at, f, 0, 4.4), "strong"),
    word("a", at(0.4, 0)[0], 288, "i mid"),
    word("x", at(x, 0)[0] - 4, 288, "i mid"),
    word("x + h", at(x + h, 0)[0] + 24, 288, "i mid"),
    word("A(x)", at(1.5, 0)[0], at(0, 1)[1], "i mid"),
    word("f", at(4.4, 0)[0] + 10, at(0, f(4.4))[1] + 4, "i"),
  )
}

const lift = () => {
  const at = plane(34, 130, 23, 48)
  return panel(
    270,
    166,
    path(`${line(at(0, 0), at(2, 2), at(7, 2), at(9, 0))}Z`, "wash"),
    axes(at, 9.8, 2.4),
    path(line(at(0, 0), at(2, 2), at(7, 2), at(9, 0)), "strong"),
    path(line(at(2, 0), at(2, 2)) + line(at(7, 0), at(7, 2)), "faint dash"),
    [2, 7, 9].map((t) => word(String(t), at(t, 0)[0], 156, "mid q")),
    word("2", 24, at(0, 2)[1] + 6, "end q"),
  )
}

/** Tea that starts at 80 °C in a room at 20 °C, over ten minutes. */
const tea = (t: number) => 20 + 60 * exp(-t / 10)
const levelled = () => {
  const at = plane(80, 280, 52, 3)
  const mean = 20 + 60 * (1 - exp(-1))
  const c = -10 * Math.log(1 - exp(-1))
  return panel(
    660,
    336,
    box(80, at(0, mean)[1], 520, mean * 3, "wash"),
    axes(at, 10.7, 86),
    path(curve(at, tea, 0, 10), "strong"),
    path(line(at(0, mean), at(10, mean)), "red"),
    dot(...at(c, mean)),
    [20, 80].map((d) => word(String(d), 68, at(0, d)[1] + 6, "end q")),
    word("58", 68, at(0, mean)[1] + 6, "r end"),
    word("10", at(10, 0)[0], 306, "mid q"),
    word("°C", 94, 30, "i q"),
    word("minutes", 560, 330, "i q end"),
  )
}

const parts = () => {
  const at = plane(34, 180, 200, 150)
  const f = (x: number) => x ** 1.6
  return panel(
    270,
    214,
    path(`${curve(at, f, 0, 1)}L${at(1, 0).join(" ")}Z`, "wash"),
    path(line(at(0, 0), at(1, 0), at(1, 1), at(0, 1), at(0, 0))),
    path(curve(at, f, 0, 1), "strong"),
    word("∫ v du", at(0.66, 0)[0], at(0, 0.14)[1], "i mid"),
    word("∫ u dv", at(0.32, 0)[0], at(0, 0.66)[1], "i mid"),
    word("u", at(1, 0)[0], 204, "i mid"),
    word("v", 22, at(0, 1)[1] + 8, "i end"),
  )
}

const sineSquared = () => {
  const at = plane(20, 120, 36, 96)
  return panel(
    270,
    150,
    axes(at, 6.7, 1.1),
    path(
      curve(at, (x) => sin(x) ** 2, 0, 2 * PI),
      "strong",
    ),
    path(line(at(0, 0.5), at(2 * PI, 0.5)), "red"),
    word("½", at(2 * PI, 0)[0] + 6, at(0, 0.5)[1] + 6, "r"),
  )
}

const rootTriangle = () => {
  const [o, a, p] = [
    [30, 170],
    [190, 170],
    [190, 50],
  ] as [number, number][]
  return panel(
    270,
    206,
    path(`${line(o, a, p)}Z`),
    path("M176 170v-14h14", "faint"),
    path("M66 170A36 36 0 0 0 58.8 148.4", "faint"),
    word("a", 100, 98, "i end"),
    word("x", 204, 116, "i"),
    word("√(a² − x²)", 112, 198, "i mid"),
    word("θ", 74, 162, "i"),
  )
}

const tails = () => {
  const at = plane(80, 270, 62, 220)
  return panel(
    660,
    316,
    under(at, (x) => 1 / (x * x), 1, 8.8),
    axes(at, 9, 1.08),
    path(line(at(1, 0), at(1, 1)), "faint dash"),
    path(
      curve(at, (x) => 1 / x, 1, 8.8),
      "blue",
    ),
    path(
      curve(at, (x) => 1 / (x * x), 1, 8.8),
      "strong",
    ),
    word("1/x", at(3, 0)[0], at(0, 0.42)[1], "b"),
    word("1/x²", at(1.14, 0)[0], at(0, 0.04)[1]),
    word("1", at(1, 0)[0], 298, "mid q"),
  )
}

const spike = () => {
  const at = plane(34, 180, 190, 32)
  const f = (x: number) => 1 / sqrt(x)
  // The curve leaves the picture through its upper edge.
  const top = 1 / 5.6 ** 2
  return panel(
    270,
    214,
    path(
      `${curve(at, f, top, 1, 160)}L${at(1, 0).join(" ")}L${at(0, 0).join(" ")}L${at(0, f(top)).join(" ")}Z`,
      "wash",
    ),
    axes(at, 1.15, 5.6),
    path(curve(at, f, top, 1.1, 160), "strong"),
    word("1", at(1, 0)[0], 206, "mid q"),
  )
}

/** One piece of a curve, filled in three ways. */
const threeRules = () => {
  const f = (x: number) => 0.7 + 1.5 * x - 0.95 * x * x + 0.35 * sin(2.4 * x)
  const one = (left: number, name: string, top: (at: At) => string) => {
    const at = plane(left, 190, 100, 100)
    return [
      path(`${top(at)}L${at(1.6, 0).join(" ")}L${at(0, 0).join(" ")}Z`, "wash"),
      path(line(at(-0.08, 0), at(1.68, 0))),
      path(top(at), "red"),
      path(curve(at, f, 0, 1.6), "strong"),
      word(name, at(0.8, 0)[0], 222, "mid"),
    ].join("")
  }
  const [a, m, b] = [f(0), f(0.8), f(1.6)]
  const bend = (x: number) => a + ((b - a) * x) / 1.6 + (4 * (m - (a + b) / 2) * x * (1.6 - x)) / 2.56
  return panel(
    660,
    240,
    one(26, "midpoint", (at) => line(at(0, m), at(1.6, m))),
    one(248, "trapezoid", (at) => line(at(0, a), at(1.6, b))),
    one(470, "Simpson", (at) => curve(at, bend, 0, 1.6)),
  )
}

export const sums: Record<string, Drawing> = {
  "shifted-paths": {
    description:
      "Three curves of position against time with the same shape, one above the other. They start at 0, 3 and 6 metres. At the same moment, all three have the same slope.",
    panels: [shifted()],
  },
  "speed-bars": {
    description:
      "The speed of a car against time, a straight line that rises from zero, drawn twice. In the first the 3 seconds are cut into 3 pieces, with one bar below the line and one reaching above it in each. In the second there are 12 pieces, and the bars leave much less room between them.",
    wide: true,
    panels: [bars(3, "speed, 3 pieces"), bars(12, "speed, 12 pieces")],
  },
  "plus-minus": {
    description:
      "A curve from a to b that is first above the axis and then below it. The area above is marked with a plus and the area below with a minus.",
    panels: [plusMinus()],
  },
  "last-strip": {
    description:
      "A curve f with the area under it from a to x, named A(x). A narrow strip from x to x + h is added at its right edge.",
    panels: [lastStrip()],
  },
  "lift-ride": {
    description:
      "The speed of a lift against time. It rises steadily to 2 in 2 seconds, stays there until 7 seconds and falls to zero at 9 seconds. The area below is filled.",
    panels: [lift()],
  },
  "levelled-tea": {
    description:
      "The temperature of a cup of tea falling from 80 degrees over ten minutes. A rectangle of the same width reaches to 58 degrees. The curve crosses its top edge once, before the middle.",
    panels: [levelled()],
  },
  "two-areas": {
    description:
      "A rectangle with sides u and v. A curve from one corner to the opposite one cuts it in two. The part below the curve is the integral of v du, and the part above it the integral of u dv.",
    panels: [parts()],
  },
  "sine-squared": {
    description: "The square of a sine. It swings between 0 and 1, evenly about a level line at one half.",
    panels: [sineSquared()],
  },
  "root-triangle": {
    description:
      "A right-angled triangle with the angle θ. Its longest side is a, the side opposite θ is x, and the third side is the square root of a squared minus x squared.",
    panels: [rootTriangle()],
  },
  "two-tails": {
    description:
      "The curves 1/x and 1/x squared from 1 to the right. Both fall towards the axis. The area under 1/x squared is filled, and 1/x stays well above it.",
    panels: [tails()],
  },
  spike: {
    description:
      "The curve one over the square root of x. Towards zero it rises beside the vertical axis and out of the picture. The area under it from there to 1 is filled.",
    panels: [spike()],
  },
  "three-rules": {
    description:
      "The same piece of a curve three times. In the first its area is replaced by a rectangle as high as the curve in the middle, in the second by a shape with a slanting straight top, and in the third by one with a curved top that fits closely.",
    panels: [threeRules()],
  },
}
