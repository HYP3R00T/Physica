// Drawings for the kinematics notes on models of motion, from standing still to going round.
import { axes, curve, line, plane } from "./curves.ts"
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { ticks } from "./motion.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin, sqrt, tan } = Math

const straightGraphs = () => {
  const at = plane(30, 180, 220, 150)
  return panel(
    270,
    206,
    axes(at, 1.05, 1.1),
    path(line(at(0, 0.62), at(1, 0.62))),
    path(line(at(0, 0.1), at(1, 1)), "red"),
    path(line(at(0, 0.42), at(1, 0.06)), "blue"),
    word("time", 262, 202, "i q end"),
  )
}

const underSpeed = () => {
  const at = plane(40, 180, 200, 130)
  return panel(
    270,
    206,
    path(`${line(at(0, 0), at(0, 0.45), at(1, 0.45), at(1, 0))}Z`, "wash"),
    path(`${line(at(0, 0.45), at(1, 1.05), at(1, 0.45))}Z`, "wash"),
    axes(at, 1.12, 1.15),
    path(line(at(0, 0.45), at(1, 1.05)), "red"),
    word("v₀t", at(0.5, 0)[0], at(0, 0.2)[1], "i mid"),
    word("½at²", at(0.74, 0)[0], at(0, 0.56)[1], "i mid"),
    word("t", at(1, 0)[0], 202, "i mid q"),
  )
}

/** A trolley at 3t − t² metres. */
const ramp = () => {
  const at = plane(440, 140, 62, 62)
  const x = (t: number) => 3 * t - t * t
  const turn: Place = at(x(1.5), 0)
  return panel(
    660,
    176,
    path(line(at(-4.6, 0), at(3, 0))),
    range(-4, 2).map(
      (m) => path(`M${at(m, 0).join(" ")}v6`) + word(String(m).replace("-", "−"), at(m, 0)[0], 168, "mid q"),
    ),
    path(`M${at(0, 0)[0]} 100H${turn[0]}`, "blue"),
    path(`M${turn[0]} 100C${turn[0] + 26} 100 ${turn[0] + 26} 60 ${turn[0]} 60`, "faint"),
    arrow([turn[0], 60], [at(-4, 0)[0], 60], "red"),
    dot(at(0, 0)[0], 100),
    dot(turn[0], 100, 0),
    word("2.25 m", at(1.1, 0)[0], 88, "b mid"),
    word("6.25 m", at(-1.4, 0)[0], 46, "r mid"),
  )
}

/** A jump of 40 cm. The upper half of it, in height, is the longer part in time. */
const jump = () => {
  const up = sqrt(0.8 / 9.8)
  const at = plane(100, 230, 800, 480)
  const f = (t: number) => 0.4 - 4.9 * (t - up) ** 2
  const half = up / sqrt(2)
  const [a, b] = [up - half, up + half]
  return panel(
    660,
    300,
    axes(at, 0.64, 0.44),
    path(line(at(0, 0.2), at(0.6, 0.2)), "faint dash"),
    path(curve(at, f, 0, 2 * up), "strong"),
    path(curve(at, f, a, b), "red"),
    dot(...at(a, 0.2)),
    dot(...at(b, 0.2)),
    path(line(at(a, 0.2), at(a, 0)) + line(at(b, 0.2), at(b, 0)), "faint dash"),
    word("40 cm", 86, at(0, 0.4)[1] + 6, "end q"),
    word("20 cm", 86, at(0, 0.2)[1] + 6, "end q"),
    word("0.40 s", at(up, 0)[0], at(0, 0.09)[1], "r mid"),
    ticks(at, [2 * up], () => "0.57 s"),
    word("time", 646, 284, "i q end"),
  )
}

/** Two balls that leave a table at the same moment, every tenth of a second. */
const dropped = () => {
  const [left, top, m] = [150, 40, 190]
  const times = range(0, 5).map((i) => i / 10)
  const fall = (t: number) => top + 4.9 * t * t * m
  return panel(
    660,
    300,
    path(`M40 ${top + 10}H${left - 14}`, "strong"),
    times.map((t) => path(`M${left} ${fall(t)}H${left + 4 * t * m}`, "faint dash")),
    path(through(range(0, 40).map((i) => [left + (i / 80) * 4 * m, fall(i / 80)])), "red"),
    times.map((t) => dot(left, fall(t), 6) + dot(left + 4 * t * m, fall(t), 6, "fill-red")),
    word("dropped", left - 16, 200, "end"),
    word("thrown", left + 2 * m - 20, 100, "r"),
  )
}

/** Throws at 20 m/s at different angles. */
const angles = () => {
  const at = plane(50, 250, 13, 13)
  const one = (degrees: number, look: string) => {
    const a = (degrees * PI) / 180
    const reach = (400 * sin(2 * a)) / 9.8
    return path(
      curve(at, (x) => x * tan(a) - (4.9 * x * x) / (400 * cos(a) ** 2), 0, reach),
      look,
    )
  }
  return panel(
    660,
    324,
    path(line(at(0, 0), at(45, 0))),
    ticks(at, [10, 20, 30, 40]),
    one(53.13, "red"),
    one(36.87, "red"),
    one(45, ""),
    one(75, "blue"),
    word("53°", at(17, 0)[0], at(0, 13.7)[1] - 2, "r"),
    word("37°", at(26, 0)[0], at(0, 4)[1] + 6, "r mid"),
    word("75°", at(16, 0)[0], at(0, 17)[1] - 4, "b"),
    word("45°", at(33.5, 0)[0], at(0, 7.6)[1], ""),
    word("distance, m", 640, 312, "i q end"),
  )
}

const round = () => {
  const [cx, cy, r] = [320, 160, 104]
  const place = (a: number): Place => [cx + r * cos(a), cy - r * sin(a)]
  return panel(
    660,
    320,
    `<circle class="faint" cx="${cx}" cy="${cy}" r="${r}"/>`,
    [0.4, 0.4 + (2 * PI) / 3, 0.4 + (4 * PI) / 3].map((a) => {
      const [x, y] = place(a)
      return [
        arrow([x, y], [x - 78 * sin(a), y - 78 * cos(a)], "red"),
        arrow([x, y], [x - 56 * cos(a), y + 56 * sin(a)], "blue"),
        dot(x, y, 5.5),
      ].join("")
    }),
    dot(cx, cy, 3),
    word("velocity", place(0.4)[0] + 4, place(0.4)[1] - 56, "r"),
    word("acceleration", place(0.4)[0] + 18, place(0.4)[1] + 30, "b"),
  )
}

export const movers: Record<string, Drawing> = {
  "straight-graphs": {
    description:
      "Three straight lines on a graph of position against time. One is level, one climbs, and one slopes gently down.",
    panels: [straightGraphs()],
  },
  "under-speed": {
    description:
      "A graph of velocity against time, a straight line that starts at v₀ and rises. The area under it is a rectangle, v₀ times t, with a triangle of half a t squared on top.",
    panels: [underSpeed()],
  },
  "up-the-ramp": {
    description:
      "A line with marks from minus 4 to 2 metres. From 0 a track goes 2.25 metres to the right, turns, and goes 6.25 metres back to the left, to minus 4.",
    panels: [ramp()],
  },
  jump: {
    description:
      "Height against time for a jump of 40 centimetres that lasts 0.57 seconds. The part above 20 centimetres takes 0.40 seconds, most of the time.",
    panels: [jump()],
  },
  "dropped-and-thrown": {
    description:
      "Two balls leave the edge of a table together, drawn every tenth of a second. One falls straight down. The other also moves to the right, by equal steps. At every moment both are at the same height.",
    panels: [dropped()],
  },
  "four-angles": {
    description:
      "Four throws at the same speed. The ones at 37 and 53 degrees land at the same place, 39 metres away. The one at 45 degrees lands a little further away, and the one at 75 degrees goes highest and lands at 20 metres.",
    panels: [angles()],
  },
  "round-and-round": {
    description:
      "A circle with a moving point drawn at three places. At each, the velocity lies along the circle and the acceleration points to the middle. All velocities are equally long, and so are all accelerations.",
    panels: [round()],
  },
}
