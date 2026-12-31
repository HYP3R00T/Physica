// Drawings for the first half of "Momentum, forces and Newton's laws": mass, momentum, forces and the three laws.
import { axes, curve, line, plane } from "./curves.ts"
import { arrow, box, type Drawing, dot, panel, path, range, word } from "./ink.ts"
import { ticks } from "./motion.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin } = Math

/** An arrow from a place, at an angle in degrees above the horizontal. */
export const toward = ([x, y]: Place, degrees: number, long: number, look = "") =>
  arrow([x, y], [x + long * cos((degrees * PI) / 180), y - long * sin((degrees * PI) / 180)], look)

const wheels = (x: number, y: number, width: number) =>
  [0.22, 0.78].map((part) => dot(x + part * width, y + 8, 8, "")).join("")

/** Speeds of 0.60 and 0.24 m/s, one second after the spring let go. One metre is 260 wide. */
const trolleys = () => {
  const [y, m] = [104, 260]
  const [left, right] = [300, 360]
  const wide = 84
  const [a, b] = [left - 0.6 * m, right + 0.24 * m]
  return panel(
    660,
    196,
    path(`M20 ${y + 56}H640`),
    path(`M${left} ${y - 34}V${y + 56}M${right} ${y - 34}V${y + 56}`, "faint dash"),
    box(a - wide, y, wide, 40, "wash"),
    wheels(a - wide, y + 40, wide),
    box(b, y, wide + 30, 40, "wash"),
    wheels(b, y + 40, wide + 30),
    arrow([left, y - 22], [a, y - 22], "red"),
    arrow([right, y - 22], [b, y - 22], "blue"),
    path(
      `M${left + 6} ${y + 46}${range(1, 8)
        .map((i) => `L${left + 6 + i * 6} ${y + (i % 2 ? 34 : 46)}`)
        .join("")}`,
    ),
    word("60 cm", (left + a) / 2, y - 36, "mid r"),
    word("24 cm", (right + b) / 2, y - 36, "mid b"),
    word("1.0 kg", a - wide / 2, y + 26, "mid"),
    word("?", b + wide / 2 + 15, y + 26, "mid"),
  )
}

/** Momenta of 400 east and 400 north, from one point. */
const corner = () => {
  const at = plane(210, 236, 0.48, 0.48)
  return panel(
    660,
    276,
    arrow(at(0, 0), at(400, 0)),
    arrow(at(0, 0), at(0, 400)),
    arrow(at(400, 0), at(0, 400), "red"),
    dot(...at(0, 0)),
    word("before, 400", at(200, 0)[0], at(0, 0)[1] + 30, "mid"),
    word("after, 400", at(0, 0)[0] - 14, at(0, 200)[1], "end"),
    word("change, 566", at(230, 0)[0], at(0, 230)[1], "r"),
  )
}

/** The momentum of the ball falls from 4.0 to −3.2 in 12 milliseconds, fastest in the middle. */
const bounce = () => {
  const at = plane(130, 168, 22, 26)
  const p = (t: number) => (t < 4 ? 4 : t > 16 ? -3.2 : 4 - 3.6 * (1 - cos((PI * (t - 4)) / 12)))
  return panel(
    660,
    300,
    path(line(at(0, 5), at(0, -4.4))),
    path(line(at(0, 0), at(21.5, 0))),
    path(line(at(4, 4), at(4, 0)) + line(at(16, 0), at(16, -3.2)), "faint dash"),
    path(line(at(4, 4), at(16, -3.2)), "blue dash"),
    path(curve(at, p, 0, 20), "red"),
    dot(...at(4, 4)),
    dot(...at(16, -3.2)),
    word("4.0", at(0, 0)[0] - 12, at(0, 4)[1] + 6, "end"),
    word("0", at(0, 0)[0] - 12, at(0, 0)[1] + 6, "end q"),
    word("−3.2", at(0, 0)[0] - 12, at(0, -3.2)[1] + 6, "end"),
    path(line(at(-0.3, 4), at(0.3, 4)) + line(at(-0.3, -3.2), at(0.3, -3.2))),
    word("0.012 s", at(10, 0)[0] + 62, at(0, 0)[1] - 12, "mid q"),
    word("time", 640, at(0, 0)[1] - 12, "i q end"),
    word("momentum, kg m/s", at(0.7, 0)[0], 32, "i q"),
  )
}

/** Pulls of (40, 30), (24, −10) and (−14, 0) newtons, on the crate and tip to tail. */
const ropes = () => {
  const one = plane(150, 170, 3, 3)
  const two = plane(400, 170, 3.6, 3.6)
  return panel(
    660,
    262,
    box(one(0, 0)[0] - 17, one(0, 0)[1] - 17, 34, 34, "wash"),
    arrow(one(0, 0), one(40, 30)),
    arrow(one(0, 0), one(24, -10)),
    arrow(one(0, 0), one(-14, 0)),
    word("50 N", one(40, 0)[0] + 8, one(0, 30)[1] + 4),
    word("26 N", one(24, 0)[0] + 10, one(0, -10)[1] + 10),
    word("14 N", one(-14, 0)[0] - 10, one(0, 0)[1] + 6, "end"),
    arrow(two(0, 0), two(40, 30)),
    arrow(two(40, 30), two(64, 20)),
    arrow(two(64, 20), two(50, 20)),
    arrow(two(0, 0), two(50, 20), "red"),
    dot(...two(0, 0)),
    word("54 N", two(32, 0)[0], two(0, 7)[1] + 8, "r"),
    word("resultant", two(32, 0)[0], two(0, 7)[1] + 36, "r"),
  )
}

/** Trailers A and B, with a line round A, round B and round both. */
const trailers = () => {
  const row = (y: number, inside: "A" | "B" | "both") => {
    const [b, a] = [150, 370]
    const wide = 110
    const f = (n: number) => n * 0.13
    const mid = y + 20
    const [from, to] = inside === "A" ? [a, a + wide] : inside === "B" ? [b, b + wide] : [b, a + wide]
    const front = (n: number, start: number) => [
      arrow([start, mid], [start + f(n), mid], "red"),
      n === 500
        ? word("500", start + f(n) / 2 + 20, mid - 12, "mid r")
        : word(String(n), start + f(n) + 10, mid + 7, "r"),
    ]
    const back = (n: number, start: number, look: string, level = mid) => [
      arrow([start, level], [start - f(n), level], look),
      look === "red"
        ? word(String(n), start - f(n) / 2 - 8, level - 10, "mid r")
        : word(String(n), start - f(n) - 8, level + 7, "end b"),
    ]
    return [
      path(`M${b + wide} ${mid}H${a}`, "faint"),
      box(b, y, wide, 40, inside === "A" ? "faint" : "wash"),
      box(a, y, wide, 40, inside === "B" ? "faint" : "wash"),
      word("B", b + wide / 2, y + 27, "mid"),
      word("A", a + wide / 2, y + 27, "mid"),
      path(`M${from - 10} ${y - 12}H${to + 10}V${y + 62}H${from - 10}Z`, "dash"),
      inside === "A" && [front(900, a + wide), back(500, a, "red", y + 8), back(300, a, "blue", y + 46)],
      inside === "B" && [front(500, b + wide), back(400, b, "blue", y + 46)],
      inside === "both" && [front(900, a + wide), back(300, a, "blue", y + 46), back(400, b, "blue", y + 46)],
    ]
      .flat(3)
      .filter(Boolean) as string[]
  }
  return panel(660, 344, row(38, "A"), row(148, "B"), row(260, "both"))
}

/** Both pucks have the acceleration (0, 3). One starts at rest and one at (4, 0). */
const pucks = () => {
  const at = plane(150, 318, 44, 44)
  const times = range(0, 4).map((i) => i / 2)
  return panel(
    660,
    358,
    axes(at, 10.8, 6.5),
    path(
      curve(at, (x) => 1.5 * (x / 4) ** 2, 0, 8),
      "blue",
    ),
    path(line(at(0, 0), at(0, 6)), "red"),
    times.map((t) => dot(...at(4 * t, 1.5 * t * t), 6) + dot(...at(0, 1.5 * t * t), 6, "fill-red")),
    arrow(at(6, 3.375), at(6, 5.1)),
    arrow(at(0.0, 3.375), at(0, 5.1)),
    word("force", at(6, 0)[0] - 12, at(0, 4.6)[1], "end"),
    word("from rest", at(0, 0)[0] - 16, at(0, 3.2)[1], "end r"),
    word("moving at first", at(5.1, 0)[0], at(0, 1.6)[1] + 14, "b"),
    ticks(at, [4, 8]),
    word("x, m", at(10.8, 0)[0], at(0, 0)[1] + 26, "i q end"),
    word("y, m", at(0.3, 0)[0], at(0, 6.5)[1] + 6, "i q"),
  )
}

/** Equal forces of 200 kN. Accelerations of 20 and 200 m/s², drawn to one scale. */
const crash = () => {
  const y = 90
  const hit = 330
  return panel(
    660,
    250,
    path(`M20 ${y + 76}H640`),
    box(hit - 200, y - 40, 200, 100, "wash"),
    wheels(hit - 200, y + 60, 200),
    box(hit, y + 16, 90, 44, "wash"),
    wheels(hit, y + 60, 90),
    word("10 000 kg", hit - 100, y - 54, "mid"),
    word("1000 kg", hit + 60, y - 12, "mid"),
    arrow([hit - 8, y + 36], [hit - 128, y + 36], "red"),
    arrow([hit + 8, y + 36], [hit + 128, y + 36], "red"),
    word("forces", hit + 142, y + 43, "r"),
    arrow([hit - 100, y + 112], [hit - 117, y + 112], "blue"),
    arrow([hit + 8, y + 112], [hit + 178, y + 112], "blue"),
    word("20 m/s²", hit - 128, y + 119, "end b"),
    word("200 m/s²", hit + 190, y + 119, "b"),
    word("accelerations", hit - 0, y + 150, "mid b"),
  )
}

export const forces: Record<string, Drawing> = {
  "trolleys-apart": {
    description:
      "Two trolleys on a track, pushed apart by a spring between them. In one second the left one, of 1.0 kilogram, has moved 60 centimetres to the left. The right one, whose mass isn't known, has moved 24 centimetres to the right.",
    panels: [trolleys()],
  },
  "corner-momentum": {
    description:
      "Two arrows from one point, both 400 long. One points east, the momentum before, and one points north, the momentum after. A red arrow from the tip of the first to the tip of the second points north-west and is 566 long.",
    panels: [corner()],
  },
  "bounce-momentum": {
    description:
      "Momentum against time. It stays at 4.0, falls to minus 3.2 within 0.012 seconds, and stays there. The fall is a smooth curve, steepest in the middle. A dashed straight line joins its start and its end.",
    panels: [bounce()],
  },
  "three-ropes": {
    description:
      "Left, a crate with three pulls: 50 newtons to the upper right, 26 newtons to the lower right and 14 newtons to the left. Right, the same three arrows laid tip to tail. An arrow from the start to the end is the resultant, 54 newtons to the right and a little up.",
    panels: [ropes()],
  },
  "two-trailers": {
    description:
      "Trailer B behind trailer A, three times. With a line round A, the forces are 900 forward, and 500 and 300 backward. With a line round B, they are 500 forward and 400 backward. With a line round both, they are 900 forward, and 300 and 400 backward, and the rope between the trailers has no arrow.",
    panels: [trailers()],
  },
  "two-pucks": {
    description:
      "Paths of two pucks on ice, with the same force on both, in the y direction. The one that started from rest goes straight along y to 6 metres. The one that was moving along x follows a curve that bends towards y and reaches x = 8, y = 6 at the same time.",
    panels: [pucks()],
  },
  "lorry-and-car": {
    description:
      "A lorry of 10 000 kilograms and a car of 1000 kilograms touch head-on. The two forces are equally long arrows in opposite directions, one on each vehicle. Below, the acceleration of the lorry is a short arrow, 20 metres per second squared, and that of the car is ten times as long, 200.",
    panels: [crash()],
  },
}
