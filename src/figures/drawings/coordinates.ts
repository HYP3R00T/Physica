// Drawings for the kinematics notes on coordinates and on relative motion.
import { line, plane } from "./curves.ts"
import { arrow, box, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import type { Place } from "./vectors.ts"

const { cos, sin } = Math

/** The pen of a plotter that draws from (0, 0) to (30, 40), in millimetres. */
const plotter = () => {
  const at = plane(170, 300, 6, 6)
  return panel(
    660,
    340,
    box(...at(-4, 46), 52 * 6, 50 * 6, "wash"),
    path(line(at(0, 0), at(30, 40)), "strong"),
    path(line(at(30, 0), at(30, 40)) + line(at(0, 40), at(30, 40)), "faint dash"),
    arrow(at(0, 0), at(30, 0), "blue"),
    arrow(at(0, 0), at(0, 40), "blue"),
    dot(...at(30, 40), 6, "fill-red"),
    word("30 mm/s", at(15, 0)[0], at(0, 0)[1] - 12, "b mid"),
    word("40 mm/s", at(-6, 0)[0], at(0, 20)[1] + 6, "b end"),
    word("50 mm/s", at(20, 0)[0], at(0, 22)[1] + 6, ""),
    word("pen", at(32, 0)[0], at(0, 40)[1] + 6, "r"),
  )
}

/** The child of the note: outwards at 1 m/s while the roundabout turns at 0.5 rad/s. */
const roundabout = () => {
  const at = plane(300, 200, 62, 62)
  const where = (t: number): Place => at(t * cos(t / 2), t * sin(t / 2))
  const t = 2
  const [c, s] = [cos(t / 2), sin(t / 2)]
  const [x, y] = [t * c, t * s]
  return panel(
    660,
    360,
    `<circle class="faint" cx="300" cy="200" r="${2.55 * 62}"/>`,
    path(line(at(0, 0), at(2.55, 0)), "faint dash"),
    path(line(at(0, 0), where(t)), "faint"),
    path(through(range(0, 60).map((i) => where((i / 60) * 2.5))), "strong"),
    arrow(at(x, y), at(x + c, y + s), "blue"),
    arrow(at(x, y), at(x - s, y + c), "blue"),
    arrow(at(x, y), at(x + c - s, y + s + c), "red"),
    dot(...at(0, 0)),
    dot(...at(x, y), 5.5),
    word("outwards", at(x + c, 0)[0] + 14, at(0, y + s)[1] + 10, "b"),
    word("round", at(x - s, 0)[0] - 10, at(0, y + c)[1] + 4, "b end"),
    word("velocity", at(x + c - s, 0)[0] + 12, at(0, y + s + c)[1] + 2, "r"),
  )
}

/** The two unit vectors at one direction and at one a little further round. */
const turning = () => {
  const at = plane(40, 196, 150, 150)
  const pair = (angle: number, look: string) => {
    const [c, s] = [cos(angle), sin(angle)]
    const [x, y] = [0.95 * c, 0.95 * s]
    return [
      path(line(at(0, 0), at(x, y)), "faint"),
      arrow(at(x, y), at(x + 0.42 * c, y + 0.42 * s), look),
      arrow(at(x, y), at(x - 0.42 * s, y + 0.42 * c), look),
      dot(...at(x, y)),
    ].join("")
  }
  return panel(270, 214, pair(0.2, "blue"), pair(1, "red"), dot(...at(0, 0)))
}

/** Slanted view: x comes towards the reader and to the left, y goes right, z goes up. */
const space =
  ([left, bottom]: Place, unit: number) =>
  (x: number, y: number, z: number): Place => [left + unit * (y - 0.45 * x), bottom - unit * (z - 0.38 * x)]

const twoSystems = () => {
  const angle = 0.95
  const frame = (at: ReturnType<typeof space>, reach: number) => [
    arrow(at(0, 0, 0), at(reach, 0, 0), "faint"),
    arrow(at(0, 0, 0), at(0, reach, 0), "faint"),
    arrow(at(0, 0, 0), at(0, 0, reach), "faint"),
    word("x", at(reach, 0, 0)[0] - 14, at(reach, 0, 0)[1] + 10, "i q end"),
    word("y", at(0, reach, 0)[0] + 10, at(0, reach, 0)[1] + 6, "i q"),
    word("z", at(0, 0, reach)[0] - 12, at(0, 0, reach)[1] + 8, "i q end"),
  ]
  const arc = (at: ReturnType<typeof space>, r: number, to: number) =>
    path(through(range(0, 24).map((i) => at(r * cos((i / 24) * to), r * sin((i / 24) * to), 0))), "blue")
  const left = space([170, 216], 150)
  const [c, s] = [cos(angle), sin(angle)]
  const [rho, high] = [1.05, 0.95]
  const right = space([170, 216], 150)
  const [r, polar] = [1.4, 0.8]
  const [flat, up] = [r * sin(polar), r * cos(polar)]
  return [
    panel(
      430,
      330,
      frame(left, 1.35),
      path(line(left(0, 0, 0), left(rho * c, rho * s, 0)), "blue"),
      path(line(left(rho * c, rho * s, 0), left(rho * c, rho * s, high)), "blue"),
      path(line(left(0, 0, high), left(rho * c, rho * s, high)), "faint dash"),
      arc(left, 0.42, angle),
      dot(...left(rho * c, rho * s, high), 5.5, "fill-red"),
      word("ρ", left(0.8 * c, 0.8 * s, 0)[0], left(0.8 * c, 0.8 * s, 0)[1] + 24, "i b mid"),
      word("φ", left(0.5, 0.2, 0)[0], left(0.62, 0.3, 0)[1] + 12, "i b mid"),
      word("z", left(rho * c, rho * s, high / 2)[0] + 12, left(rho * c, rho * s, high / 2)[1] + 6, "i b"),
    ),
    panel(
      430,
      330,
      frame(right, 1.35),
      path(line(right(0, 0, 0), right(flat * c, flat * s, up)), "blue"),
      path(line(right(0, 0, 0), right(flat * c, flat * s, 0), right(flat * c, flat * s, up)), "faint dash"),
      path(
        through(
          range(0, 24).map((i) => {
            const a = (i / 24) * polar
            return right(0.5 * sin(a) * c, 0.5 * sin(a) * s, 0.5 * cos(a))
          }),
        ),
        "blue",
      ),
      arc(right, 0.42, angle),
      dot(...right(flat * c, flat * s, up), 5.5, "fill-red"),
      word(
        "r",
        right(0.75 * flat * c, 0.75 * flat * s, 0.75 * up)[0],
        right(flat * c, flat * s, up)[1] + 14,
        "i b end",
      ),
      word("θ", right(0.2, 0.3, 0.6)[0] - 4, right(0.12, 0.2, 0.62)[1], "i b mid"),
      word("φ", right(0.5, 0.2, 0)[0], right(0.62, 0.3, 0)[1] + 12, "i b mid"),
    ),
  ]
}

/** Ship A goes north at 20 km/h from the origin, ship B west at 15 km/h from (10, 0). */
const ships = () => {
  const hours = [0, 0.12, 0.24, 0.36]
  const at = plane(60, 270, 28, 28)
  const seen = plane(60, 58, 28, 28)
  return [
    panel(
      430,
      330,
      path(line(at(0, 0), at(0, 8.4)) + line(at(10, 0), at(3.4, 0)), "faint dash"),
      hours.map((t) => path(line(at(0, 20 * t), at(10 - 15 * t, 0)), "thin")),
      hours.map((t) => dot(...at(0, 20 * t)) + dot(...at(10 - 15 * t, 0), 4.5, "fill-red")),
      word("A", at(0, 0)[0] - 16, at(0, 0)[1] + 6, "end"),
      word("B", at(10, 0)[0] + 14, at(0, 0)[1] + 6, "r"),
      word("on the map", 210, 324, "mid q"),
    ),
    panel(
      430,
      330,
      hours.map((t) => path(line(seen(0, 0), seen(10 - 15 * t, -20 * t)), "thin")),
      arrow(seen(10, 0), seen(10 - 15 * 0.4, -20 * 0.4), "red"),
      dot(...seen(0, 0)),
      hours.map((t) => dot(...seen(10 - 15 * t, -20 * t), 4.5, "fill-red")),
      word("A", seen(0, 0)[0] - 16, seen(0, 0)[1] + 6, "end"),
      word("B", seen(10, 0)[0] + 14, seen(0, 0)[1] + 6, "r"),
      word("from the deck of A", 210, 324, "mid q"),
    ),
  ]
}

/** A ball dropped from 1.2 m in a train at 30 m/s. The way across is drawn at a tenth of its length. */
const carriage = () => {
  const [ground, metre] = [260, 160]
  const end = Math.sqrt(2.4 / 9.8)
  const times = range(0, 5).map((i) => (i / 5) * end)
  const height = (t: number) => ground - metre * (1.2 - 4.9 * t * t)
  return [
    panel(
      430,
      330,
      path(`M60 ${ground}H370`),
      path(`M210 ${height(0)}V${ground}`, "faint dash"),
      times.map((t) => dot(210, height(t), 6, "fill-red")),
      word("in the train", 210, 324, "mid q"),
    ),
    panel(
      430,
      330,
      path(`M60 ${ground}H370`),
      path(through(range(0, 30).map((i) => [90 + (i / 30) * end * 480, height((i / 30) * end)])), "faint dash"),
      times.map((t) => dot(90 + t * 480, height(t), 6, "fill-red")),
      word("from the platform", 210, 324, "mid q"),
    ),
  ]
}

/** A river 60 m wide. The boat does 4 m/s through the water and the water 3 m/s. */
const river = () => {
  const [bottom, m] = [280, 3.6]
  const top = bottom - 60 * m
  const banks = path(`M40 ${bottom}H390M40 ${top}H390`, "strong")
  const v = 26
  const start: Place = [140, bottom]
  const over = Math.sqrt(7)
  return [
    panel(
      430,
      330,
      banks,
      path(line(start, [140 + 45 * m, top]), "faint dash"),
      arrow(start, [140, bottom - 4 * v], "blue"),
      arrow([140, bottom - 4 * v], [140 + 3 * v, bottom - 4 * v], "blue"),
      arrow(start, [140 + 3 * v, bottom - 4 * v], "red"),
      dot(...start),
      word("4", 126, bottom - 2 * v + 6, "b end"),
      word("3", 140 + 1.5 * v, bottom - 4 * v - 12, "b mid"),
      word("5", 140 + 1.5 * v + 16, bottom - 2 * v + 12, "r"),
      word("straight across", 210, 324, "mid q"),
    ),
    panel(
      430,
      330,
      banks,
      path(line([240, bottom], [240, top]), "faint dash"),
      arrow([240, bottom], [240 - 3 * v, bottom - over * v], "blue"),
      arrow([240 - 3 * v, bottom - over * v], [240, bottom - over * v], "blue"),
      arrow([240, bottom], [240, bottom - over * v], "red"),
      dot(240, bottom),
      word("4", 240 - 1.5 * v - 12, bottom - over * v * 0.5 + 12, "b end"),
      word("3", 240 - 1.5 * v, bottom - over * v - 12, "b mid"),
      word("2.6", 254, bottom - over * v * 0.5 + 6, "r"),
      word("upstream", 210, 324, "mid q"),
    ),
  ]
}

export const coordinates: Record<string, Drawing> = {
  plotter: {
    description:
      "A plotter draws a straight slanting line from (0, 0) to (30, 40) on a sheet. An arrow along the bottom says 30 millimetres per second, an arrow up the side says 40, and the line itself says 50.",
    panels: [plotter()],
  },
  roundabout: {
    description:
      "A turning roundabout from above, with the spiral path of a child who walks outwards. At 2 metres from the middle, one arrow points outwards and an equal one points round at a right angle to it. Their sum lies halfway between.",
    panels: [roundabout()],
  },
  "turning-directions": {
    description:
      "Two points at the same distance from an origin. At each, one unit arrow points away from the origin and one points round at a right angle. At the second point both arrows are turned by the same angle as the line from the origin.",
    panels: [turning()],
  },
  "two-systems": {
    description:
      "One point in space, given in two ways. On the left by the distance ρ from the upright axis, the angle φ round it and the height z. On the right by the distance r from the origin, the angle θ down from the upright axis and the angle φ round it.",
    panels: twoSystems(),
    wide: true,
  },
  "two-ships": {
    description:
      "Two ships at four equal steps of time. On the map ship A goes up the page and ship B goes to the left. Seen from the deck of A, B moves along one slanting straight line, down and to the left, and passes A at some distance.",
    panels: ships(),
    wide: true,
  },
  carriage: {
    description:
      "A falling ball at six equal steps of time. In the train the balls lie on an upright line. From the platform they lie on a curve that starts level and gets steeper.",
    panels: carriage(),
    wide: true,
  },
  river: {
    description:
      "Two ways to cross a river that flows to the right. On the left the boat points straight across at 4 metres per second, the water adds 3 to the right, and the boat moves at 5 on a slant. On the right it points upstream at 4, the water takes it back by 3, and it goes straight across at 2.6.",
    panels: river(),
    wide: true,
  },
}
