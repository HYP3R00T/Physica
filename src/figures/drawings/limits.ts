// Drawings for the notes on limits and continuity.
import { axes, curve, line, plane } from "./curves.ts"
import { type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

/** The average speed of a falling stone between 1 s and t, in m/s. */
const G = 9.8
const average = (t: number) => (G / 2) * (t + 1)
const missingPoint = () => {
  const at = plane(76, 290, 262, 17)
  const gap = 0.018
  const [x, y] = at(1, average(1))
  return panel(
    660,
    355,
    axes(at, 2.1, 15.4),
    path(line(at(0, average(1)), [x - 6, y]) + line([x, y + 6], at(1, 0)), "faint dash"),
    path(curve(at, average, 0, 1 - gap, 1) + curve(at, average, 1 + gap, 2, 1), "strong"),
    dot(x, y, 5, "red"),
    word("9.8", 64, y + 6, "r end"),
    word("1", x, 316, "mid q"),
    word("2", at(2, 0)[0], 316, "mid q"),
    word("average speed, m/s", 90, 30, "i q"),
    word("second moment t, s", 640, 351, "i q end"),
  )
}

const step = () => {
  const at = plane(215, 170, 180, 110)
  return panel(
    430,
    210,
    path(line(at(-1, 0), at(1, 0)) + line(at(0, -0.15), at(0, 1.3)), "faint"),
    path(line(at(-1, 0), at(-0.03, 0)) + line(at(0.03, 1), at(1, 1)), "strong"),
    dot(...at(0, 0), 5, "red"),
    dot(...at(0, 1), 5, "red"),
    word("a jump", 415, 30, "i q end"),
  )
}
const wobble = () => {
  const at = plane(215, 110, 400, 70)
  // Even steps in 1/x, so that the fast waves near the middle are drawn whole.
  const side = (sign: number) =>
    through(range(0, 700).map((i) => at(sign / (2 + (i / 700) * 60), sign * Math.sin(2 + (i / 700) * 60))))
  return panel(
    430,
    210,
    path(line(at(-0.5, 0), at(0.5, 0)), "faint"),
    path(side(-1) + side(1)),
    word("endless waves", 415, 24, "i q end"),
  )
}

const slice = () => {
  const angle = 0.8
  const at = plane(170, 290, 250, 250)
  const [p, a, t] = [at(Math.cos(angle), Math.sin(angle)), at(1, 0), at(1, Math.tan(angle))]
  const arc = (r: number) =>
    through(range(0, 40).map((i) => at(r * Math.cos((angle * i) / 40), r * Math.sin((angle * i) / 40))))
  return panel(
    660,
    326,
    path(line(p, at(0, 0), a)),
    path(line(p, t, a)),
    path(line(p, at(Math.cos(angle), 0)), "dash"),
    path(line(a, p), "blue"),
    path(arc(1), "red"),
    path(arc(0.16), "faint"),
    word("x", at(0.22, 0)[0], at(0, 0.07)[1], "i"),
    word("1", at(0.32, 0)[0], at(0, 0.42)[1], "end"),
    word("sin x", p[0] - 8, at(0, 0.3)[1], "end"),
    word("tan x", a[0] + 14, at(0, 0.5)[1]),
  )
}

/** Two walks on one path, in hours after seven and kilometres from the valley. */
const soft = (u: number) => u * u * (3 - 2 * u)
const up = (h: number) => 6 * soft(h / 8)
const down = (h: number) => 6 * (1 - soft(h / 5))
const twoDays = () => {
  const at = plane(86, 286, 64, 40)
  let [early, late] = [0, 5]
  for (let i = 0; i < 40; i++) {
    const half = (early + late) / 2
    if (up(half) < down(half)) early = half
    else late = half
  }
  return panel(
    660,
    355,
    axes(at, 8.5, 6.65),
    [0, 4, 8].map((h) => path(`M${at(h, 0).join(" ")}v6`) + word(`${7 + h}:00`, at(h, 0)[0], 316, "mid q")),
    word("6", 74, at(0, 6)[1] + 6, "end q"),
    path(curve(at, up, 0, 8), "strong"),
    path(curve(at, down, 0, 5), "blue"),
    dot(...at(early, up(early)), 6, "fill-red"),
    word("up, on Saturday", at(8, 0)[0] + 6, at(0, 2.1)[1], "end"),
    word("down, on Sunday", at(1.6, 0)[0], at(0, 5.65)[1], "b"),
    word("along the path, km", 100, 26, "i q"),
    word("time of day", 640, 351, "i q end"),
  )
}

const closer = (f: (x: number) => number, centre: number, words: string) => {
  const side = 170
  /** The last place before the curve leaves the frame. */
  const top = (reach: number) =>
    1 + reach * (range(0, 97).findLast((i) => f(1 + (reach * i) / 100) <= centre + reach) ?? 97) * 0.01
  const window = (left: number, reach: number) =>
    curve(
      (x, y) => [left + side / 2 + ((x - 1) / reach) * (side / 2), 14 + side / 2 - ((y - centre) / reach) * (side / 2)],
      f,
      1 - reach * 0.97,
      top(reach),
    )
  const frame = (left: number) => line([left, 14], [left + side, 14], [left + side, 184], [left, 184], [left, 14])
  return panel(
    430,
    216,
    path(frame(4) + frame(254), "faint"),
    path(window(4, 1), "strong"),
    path(window(254, 0.1), "strong"),
    path("M80.5 90.5h17v17h-17z", "red"),
    path("M196 99h36m-9-6l9 6l-9 6", "red"),
    word(words, 4, 210, "i q"),
    word("ten times closer", 424, 210, "i q end"),
  )
}

export const limits: Record<string, Drawing> = {
  "missing-point": {
    description:
      "A graph of the average speed of a falling stone between 1 second and a second moment t. It is a straight line that rises from 4.9 to 14.7 metres per second. At t = 1 the line has a hole, at the height 9.8.",
    panels: [missingPoint()],
  },
  "no-limit": {
    description:
      "Two graphs. In the first, the line runs along the bottom, jumps up in the middle and runs on along the top. In the second, waves of equal height crowd together without end towards the middle.",
    wide: true,
    panels: [step(), wobble()],
  },
  "circle-slice": {
    description:
      "A slice of a circle of radius 1 with the angle x. A triangle with height sin x fits inside the slice. A larger right-angled triangle with height tan x covers the slice.",
    panels: [slice()],
  },
  "two-days": {
    description:
      "Distance from the valley along the path, against time of day, for two walks. The curve for the way up starts at zero at seven and ends at 6 kilometres at three in the afternoon. The curve for the way down starts at 6 kilometres at seven and ends at zero at noon. The curves cross once.",
    panels: [twoDays()],
  },
  "ten-times-closer": {
    description:
      "Two curves, each beside its own middle seen ten times closer. The smooth curve looks almost straight from close by. The corner looks exactly as before.",
    wide: true,
    panels: [closer((x) => (x * x) / 2, 0.5, "a smooth curve"), closer((x) => Math.abs(x - 1) + 0.5, 0.5, "a corner")],
  },
}
