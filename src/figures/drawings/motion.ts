// Drawings for the first notes on kinematics: where a thing is, how fast it goes, and graphs of both.
import { type At, axes, curve, line, plane } from "./curves.ts"
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin } = Math

/** Numbers under a level axis. */
export const ticks = (at: At, values: number[], name: (x: number) => string = String) =>
  values.map((x) => path(`M${at(x, 0).join(" ")}v6`) + word(name(x), at(x, 0)[0], at(x, 0)[1] + 26, "mid q"))

/** A hammer thrown so that it turns. Its centre of mass follows a parabola. */
const hammer = () => {
  const at = plane(50, 252, 74, 74)
  const flight = (t: number): Place => [7.4 * t, 0.35 + 9.2 * t - 8.6 * t * t]
  const one = (t: number) => {
    const [x, y] = flight(t)
    const turn = 1.9 - 7.2 * t
    const along = (s: number, side = 0) =>
      at(x + s * cos(turn) - side * sin(turn), y + s * sin(turn) + side * cos(turn))
    return [
      path(line(along(-0.72), along(0.22))),
      path(line(along(0.22, -0.2), along(0.22, 0.2)), "strong"),
      dot(...at(x, y), 4.5, "fill-red"),
    ].join("")
  }
  return panel(
    660,
    280,
    path(
      through(
        range(0, 60).map((i) => {
          const [x, y] = flight((i / 60) * 1.06)
          return at(x, y)
        }),
      ),
      "red",
    ),
    [0.03, 0.22, 0.41, 0.6, 0.79, 0.98].map(one),
  )
}

/** One train seen from two frames, with the passenger as a dot. */
const twoFrames = () => {
  const row = (y: number, zero: number, unit: number, names: string[], title: string) => [
    path(`M40 ${y}H620`),
    ...names.map((name, i) => path(`M${zero + i * unit} ${y}v6`) + word(name, zero + i * unit, y + 28, "mid q")),
    word(title, 40, y - 78),
  ]
  return panel(
    660,
    300,
    row(104, 80, 120, ["0", "30", "60", "90", "120"], "on the platform, metres"),
    [0, 1, 2, 3].map((t) => dot(80 + 120 * t, 84, 6, t ? "red" : "fill-red")),
    [0, 1, 2, 3].map((t) => word(`${t} s`, 80 + 120 * t, 66, "mid r")),
    row(254, 320, 120, ["0", "30", "60"], "in the train, metres"),
    path("M200 254v6M80 254v6"),
    word("−30", 200, 282, "mid q"),
    word("−60", 80, 282, "mid q"),
    dot(320, 234, 6, "fill-red"),
    word("0 s, 1 s, 2 s, 3 s", 336, 222, "r"),
  )
}

const ant = () => {
  const at = plane(210, 316, 56, 56)
  const [start, corner, end] = [at(1, 1), at(4, 1), at(4, 5)]
  return panel(
    660,
    350,
    range(0, 5).map((i) => path(line(at(i, 0), at(i, 5.3)) + line(at(0, i), at(5.3, i)), "thin")),
    axes(at, 5.4, 5.4),
    arrow(at(0, 0), start, "faint"),
    arrow(at(0, 0), end, "faint"),
    path(line(start, corner, end), "strong"),
    arrow(start, end, "red"),
    [start, corner, end].map((place) => dot(...place)),
    word("0 s", start[0] - 12, start[1] - 10, "end"),
    word("3 s", corner[0] + 14, corner[1] + 6),
    word("7 s", end[0] + 14, end[1] + 4),
    word("5 cm", at(2.2, 0)[0], at(0, 3.3)[1], "r end"),
  )
}

/** The path of the boat in the note, (2t, t²), from 0 to 2 seconds. */
const chordsTurn = () => {
  const at = plane(170, 306, 66, 66)
  const where = (t: number): Place => [2 * t, t * t]
  const [x, y] = where(1)
  return panel(
    660,
    340,
    axes(at, 5.2, 4.5),
    path(
      curve(at, (across) => (across / 2) ** 2, 0, 4.15),
      "strong",
    ),
    [2, 1.5].map((t) => arrow(at(x, y), at(...where(t)), "blue") + dot(...at(...where(t)))),
    arrow(at(x, y), at(x + 1.9, y + 1.9), "red"),
    dot(...at(x, y), 5.5),
    word("1 s", at(x, y)[0] + 4, at(x, y)[1] + 34),
    word("1.5 s", at(3, 0)[0] - 26, at(0, 2.25)[1] - 12, "end"),
    word("2 s", at(4, 0)[0] - 18, at(0, 4)[1] + 2, "end"),
    word("velocity at 1 s", at(4.05, 0)[0], at(0, 2.9)[1] + 14, "r"),
  )
}

/** Left: a quarter turn at a steady speed. Right: the two velocities from one point, and the change. */
const bend = () => {
  const [cx, cy, R] = [70, 230, 180]
  const place = (angle: number): Place => [cx + R * sin(angle), cy - R * cos(angle)]
  const [first, second] = [place(0), place(PI / 2)]
  const v = 84
  const at = plane(130, 60, 130, 130)
  return [
    panel(
      430,
      330,
      path(through(range(0, 40).map((i) => place((i / 40) * (PI / 2)))), "faint dash"),
      arrow(first, [first[0] + v, first[1]], "blue"),
      arrow(second, [second[0], second[1] + v], "blue"),
      dot(...first),
      dot(...second),
      word("start", first[0] + 6, first[1] - 16, "b"),
      word("end, 5 s later", second[0] + 16, second[1] + 48, "b"),
    ),
    panel(
      430,
      330,
      arrow(at(0, 0), at(1, 0), "blue"),
      arrow(at(0, 0), at(0, -1), "blue"),
      arrow(at(1, 0), at(0, -1), "red"),
      word("start", at(0.5, 0)[0], 44, "b mid"),
      word("end", 114, at(0, -0.5)[1] + 6, "b end"),
      word("change", at(0.5, 0)[0] + 18, at(0, -0.5)[1] + 24, "r"),
    ),
  ]
}

/** The two parts of an acceleration, and the circle that fits the path where the car is. */
const twoParts = () => {
  const [cx, cy, R] = [126, 214, 116]
  const angle = 0.5
  const place = (a: number): Place => [cx + R * sin(a), cy - R * cos(a)]
  const [x, y] = place(angle)
  const along: Place = [cos(angle), sin(angle)]
  const inward: Place = [-sin(angle), cos(angle)]
  const [t, n] = [42, 74]
  const sum: Place = [x - t * along[0] + n * inward[0], y - t * along[1] + n * inward[1]]
  return panel(
    270,
    226,
    `<circle class="faint dash" cx="${cx}" cy="${cy}" r="${R}"/>`,
    arrow([x, y], [x + 62 * along[0], y + 62 * along[1]], ""),
    arrow([x, y], [x - t * along[0], y - t * along[1]], "blue"),
    arrow([x, y], [x + n * inward[0], y + n * inward[1]], "blue"),
    arrow([x, y], sum, "red"),
    path(
      through([
        [place(-0.3)[0] - 50 * cos(-0.3), place(-0.3)[1] - 50 * sin(-0.3)],
        ...range(0, 30).map((i) => place(-0.3 + (i / 30) * 1.4)),
        [place(1.1)[0] + 40 * cos(1.1), place(1.1)[1] + 40 * sin(1.1)],
      ]),
      "faint",
    ),
    dot(x, y),
    word("v", x + 62 * along[0] + 4, y + 62 * along[1] - 12, "i bold"),
  )
}

/** A walk: 2 m/s for 4 s, standing for 2 s, and back at 1 m/s for 4 s. */
export const WALK: Place[] = [
  [0, 0],
  [4, 8],
  [6, 8],
  [10, 4],
]
const walk = () => {
  const [high, low] = [plane(150, 190, 46, 19), plane(150, 330, 46, 28)]
  const speeds = WALK.slice(1).map(([t, x], i) => [WALK[i][0], t, (x - WALK[i][1]) / (t - WALK[i][0])])
  return panel(
    660,
    444,
    [4, 6].map((t) => path(line(high(t, 8), low(t, -1.4)), "faint dash")),
    axes(high, 10.4, 9),
    path(line(...WALK.map(([t, x]) => high(t, x))), "strong"),
    path(line(low(0, 2.6), low(0, -1.4)) + line(low(0, 0), low(10.4, 0))),
    speeds.map(([a, b, v]) => {
      const area = v ? path(`${line(low(a, 0), low(a, v), low(b, v), low(b, 0))}Z`, "wash") : ""
      return area + path(line(low(a, v), low(b, v)), "red")
    }),
    word("8 m", high(0, 8)[0] - 14, high(0, 8)[1] + 6, "end q"),
    word("position", high(0, 4)[0] - 14, high(0, 4)[1] + 6, "end"),
    word("2 m/s", low(0, 2)[0] - 14, low(0, 2)[1] + 6, "end q"),
    word("velocity", low(0, 0.7)[0] - 14, low(0, 0.6)[1] + 6, "end"),
    word("−1 m/s", low(0, -1)[0] - 14, low(0, -1)[1] + 12, "end q"),
    [4, 6, 10].map((t) => word(String(t), low(t, 0)[0], 398, "mid q")),
    word("time, s", 628, 430, "i q end"),
  )
}

/** The drone of the note, (8 cos ½t, 8 sin ½t, 0.6t), seen from above and from the side. */
const drone = () => {
  const turn = 4 * PI
  const at = plane(210, 170, 15, 15)
  const side = plane(210, 290, 15, 30)
  const t = 2
  const [x, y] = [8 * cos(t / 2), 8 * sin(t / 2)]
  const [vx, vy] = [-4 * sin(t / 2), 4 * cos(t / 2)]
  const [ax, ay] = [-x / 4, -y / 4]
  return [
    panel(
      430,
      330,
      `<circle class="strong" cx="210" cy="170" r="120"/>`,
      dot(210, 170, 3),
      arrow(at(x, y), at(x + 1.3 * vx, y + 1.3 * vy), "red"),
      arrow(at(x, y), at(x + 2.4 * ax, y + 2.4 * ay), "blue"),
      dot(...at(x, y), 5.5),
      word("velocity", at(x + vx, 0)[0] - 12, at(0, y + vy)[1] - 16, "r mid"),
      word("acceleration", at(x + 2.4 * ax, 0)[0] - 12, at(0, y + 2.4 * ay)[1] + 8, "b end"),
      word("from above", 210, 324, "mid q"),
    ),
    panel(
      430,
      330,
      path("M50 290H380"),
      path(
        through(
          range(0, 120).map((i) => {
            const s = (i / 120) * turn
            return side(8 * cos(s / 2), 0.6 * s)
          }),
        ),
        "strong",
      ),
      dot(...side(x, 0.6 * t), 5.5),
      arrow(side(x, 0.6 * t), side(x + 1.3 * vx, 0.6 * t + 1.3 * 0.6), "red"),
      word("from the side", 210, 324, "mid q"),
    ),
  ]
}

/** The boat of "Integrals in kinematics": across 5 + 0.6t² − 0.05t³, forward 3t. */
export const BOAT = (t: number): Place => [5 + 0.6 * t * t - 0.05 * t ** 3, 3 * t]
const gust = () => {
  const at = plane(140, 396, 25, 25)
  return panel(
    660,
    436,
    axes(at, 15.8, 13.4),
    path(line(at(5, 0), at(5, 13)), "faint dash"),
    path(through(range(0, 60).map((i) => at(...BOAT((i / 60) * 4)))), "strong"),
    range(0, 4).map((t) => dot(...at(...BOAT(t)))),
    arrow(at(...BOAT(0)), at(5, 3), "blue"),
    arrow(at(...BOAT(4)), at(BOAT(4)[0] + 2.4, 15), "red"),
    word("0 s", at(5, 0)[0], at(5, 0)[1] + 28, "mid"),
    range(1, 4).map((t) => word(`${t} s`, at(...BOAT(t))[0] + 16, at(...BOAT(t))[1] + 14)),
    word("no gust", at(5, 0)[0] - 14, at(0, 10)[1], "q end"),
  )
}

export const motion: Record<string, Drawing> = {
  "turning-hammer": {
    description:
      "A hammer thrown through the air, drawn at six moments. It turns over as it flies, but one point near its head follows a smooth arch.",
    panels: [hammer()],
  },
  "two-frames": {
    description:
      "One phone in two frames. On the ruler of the platform the phone is at 0, 30, 60 and 90 metres after 0, 1, 2 and 3 seconds. On the ruler of the train the phone is at 0 all the time.",
    panels: [twoFrames()],
  },
  "ant-walk": {
    description:
      "Squared paper with an ant's path: 3 cm to the right from (1, 1), then 4 cm up to (4, 5). A straight arrow of 5 cm leads from the start to the end. Two thin arrows lead from the corner of the paper to the start and to the end.",
    panels: [ant()],
  },
  "chords-turn": {
    description:
      "A curved path that bends upwards. From the point at 1 second, straight arrows lead to the points at 2 seconds and at 1.5 seconds. A third arrow touches the path at 1 second and shows the velocity there.",
    panels: [chordsTurn()],
  },
  bend: {
    description:
      "Two pictures. On the left a car goes round a quarter of a circle. Its velocity points to the right at the start and down at the end, and both arrows are equally long. On the right the same two arrows start at one point, and a third leads from the tip of the first to the tip of the second, down and to the left.",
    panels: bend(),
    wide: true,
  },
  "two-parts": {
    description:
      "A car on a curved path, with a dashed circle that fits the path there. One arrow points backwards along the path and one towards the centre of the circle. Their sum lies between them.",
    panels: [twoParts()],
  },
  "walk-graphs": {
    description:
      "Two graphs of one walk, one above the other. The position rises to 8 metres in 4 seconds, stays there until second 6 and falls to 4 metres at second 10. The velocity is 2 metres per second, then 0, then minus 1, with the areas under it shaded.",
    panels: [walk()],
  },
  "climbing-drone": {
    description:
      "A drone climbing in a spiral, seen from above and from the side. From above it goes round a circle, its velocity along the circle and its acceleration towards the middle. From the side it swings left and right while it rises steadily.",
    panels: drone(),
    wide: true,
  },
  gust: {
    description:
      "The path of a boat seen from above. It starts straight up the page. A gust bends the path to the right, and after 4 seconds it is straight again, in a new direction. A dashed line shows where it would have gone without the gust.",
    panels: [gust()],
  },
}
