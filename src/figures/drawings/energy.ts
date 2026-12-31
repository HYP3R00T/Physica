// Drawings for the first half of "Work and energy": work, kinetic energy, conservative forces and potential energy.
import { axes, curve, line, plane } from "./curves.ts"
import { toward } from "./forces.ts"
import { arrow, box, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { ticks } from "./motion.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin, sqrt, abs } = Math
const RIGHT = PI / 180

/** A suitcase pulled with 30 N at 40°. One newton is 5.6 long. */
const suitcase = () => {
  const n = 5.6
  const [x, y] = [150, 206]
  const hook: Place = [x + 86, y - 70]
  const [across, up] = [30 * n * cos(40 * RIGHT), 30 * n * sin(40 * RIGHT)]
  return panel(
    660,
    290,
    path(`M30 ${y + 14}H640`),
    box(x, y - 70, 86, 70, "wash"),
    dot(x + 16, y + 7, 7, ""),
    dot(x + 70, y + 7, 7, ""),
    path(line([hook[0] + across, hook[1]], [hook[0] + across, hook[1] - up]), "faint dash"),
    path(line([hook[0], hook[1] - up], [hook[0] + across, hook[1] - up]), "faint dash"),
    arrow(hook, [hook[0] + across, hook[1]], "red"),
    arrow(hook, [hook[0], hook[1] - up], "blue"),
    toward(hook, 40, 30 * n, "strong"),
    word("40°", hook[0] + 42, hook[1] - 11, "q"),
    word("pull, 30 N", hook[0] + across + 12, hook[1] - up + 4),
    word("23.0 N, does work", hook[0] + across + 12, hook[1] + 7, "r"),
    word("19.3 N, no work", hook[0] - 12, hook[1] - up + 10, "b end"),
    arrow([x, y + 48], [x + 280, y + 48]),
    word("displacement", x + 294, y + 55),
  )
}

/** +20 kN over 100 m, nothing over 120 m, −25 kN over 80 m. */
const wagon = () => {
  const at = plane(100, 150, 1.65, 4)
  const area = (from: number, to: number, f: number) =>
    path(`${line(at(from, 0), at(from, f), at(to, f), at(to, 0))}Z`, "wash") + path(line(at(from, f), at(to, f)), "red")
  return panel(
    660,
    296,
    area(0, 100, 20),
    area(220, 300, -25),
    path(line(at(0, 28), at(0, -30))),
    path(line(at(0, 0), at(325, 0))),
    path(line(at(100, 0), at(220, 0)), "red"),
    word("20", at(0, 0)[0] - 12, at(0, 20)[1] + 6, "end"),
    word("−25", at(0, 0)[0] - 12, at(0, -25)[1] + 6, "end"),
    path(line(at(-3, -25), at(3, -25))),
    word("0", at(0, 0)[0] - 12, at(0, 0)[1] + 6, "end q"),
    word("+2000 kJ", at(50, 0)[0], at(0, 10)[1] + 7, "mid"),
    word("−2000 kJ", at(260, 0)[0], at(0, -12.5)[1] + 7, "mid"),
    word("100", at(100, 0)[0], at(0, 0)[1] + 26, "mid q"),
    word("220", at(220, 0)[0] - 8, at(0, 0)[1] + 26, "end q"),
    word("300", at(300, 0)[0], at(0, 0)[1] - 12, "mid q"),
    word("force, kN", at(6, 0)[0], at(0, 28)[1] + 8, "i q"),
    word("position, m", 648, at(0, 0)[1] - 50, "i q end"),
  )
}

/** Both slides fall by two metres. One metre is 62 long. The straight one is tilted by 30°. */
const twoSlides = () => {
  const m = 62
  const [top, ground] = [60, 60 + 2 * m]
  const steep: Place = [70 + 2 * m * sqrt(3), ground]
  const long: Place[] = range(0, 60).map((i) => {
    const t = i / 60
    return [380 + 236 * t, top + 2 * m * (t + 0.05 * sin(2 * PI * 2 * t))]
  })
  const mid: Place = [70 + m * sqrt(3), top + m]
  return panel(
    660,
    262,
    path(`M20 ${ground}H640`),
    path(`M30 ${top}H70V${ground}M340 ${top}H380V${ground}`),
    path(line([70, top], steep), "strong"),
    path(through(long), "strong"),
    dot(mid[0] + 5, mid[1] - 9, 9, "wash"),
    arrow([mid[0] + 5, mid[1] - 9], [mid[0] + 5, mid[1] + 51], "red"),
    toward([mid[0] + 5, mid[1] - 9], 60, 52),
    toward([mid[0] + 5, mid[1] - 9], 150, 15.6, "blue"),
    word("mg", mid[0] - 6, mid[1] + 46, "r i end"),
    word("N", mid[0] + 40, mid[1] - 44, "i"),
    word("f", mid[0] - 18, mid[1] - 22, "b i end"),
    word("straight, 4.0 m", 150, ground + 34, "mid"),
    word("longer and flatter", 500, ground + 34, "mid"),
    word("2.0 m", 330, top + m + 6, "end q"),
    path(`M338 ${top + 6}V${ground - 6}`, "faint"),
  )
}

/** ½ · 1200 · v² in kilojoules, with v in km/h. */
const carEnergy = (v: number) => 0.6 * (v / 3.6) ** 2
const kineticParabola = () => {
  const at = plane(110, 296, 4.2, 0.52)
  return panel(
    660,
    362,
    axes(at, 122, 530),
    path(line(at(0, carEnergy(50)), at(50, carEnergy(50)), at(50, 0)), "faint dash"),
    path(line(at(0, carEnergy(100)), at(100, carEnergy(100)), at(100, 0)), "faint dash"),
    path(curve(at, carEnergy, 0, 106), "strong"),
    arrow(at(6, 0), at(6, carEnergy(50)), "blue"),
    arrow(at(6, carEnergy(50)), at(6, carEnergy(100)), "red"),
    dot(...at(50, carEnergy(50))),
    dot(...at(100, carEnergy(100))),
    word("+116 kJ", at(9, 0)[0], at(0, 58)[1] + 6, "b"),
    word("+347 kJ", at(9, 0)[0], at(0, 290)[1] + 6, "r"),
    word("116", at(0, 0)[0] - 12, at(0, carEnergy(50))[1] + 6, "end"),
    word("463", at(0, 0)[0] - 12, at(0, carEnergy(100))[1] + 6, "end"),
    ticks(at, [50, 100]),
    word("speed, km/h", 648, at(0, 0)[1] + 56, "i q end"),
    word("kinetic energy, kJ", at(3, 0)[0], at(0, 530)[1] + 2, "i q"),
  )
}

/** Speeds in km/h against distance in units of the stopping distance from 50 km/h. */
const braking = () => {
  const at = plane(100, 246, 330, 3.3)
  const stop = (v0: number) => line(...range(0, v0).map((lost) => at((v0 ** 2 - (v0 - lost) ** 2) / 2500, v0 - lost)))
  return panel(
    660,
    300,
    axes(at, 1.6, 66),
    path(line(at(1, 0), at(1, 66)), "faint dash"),
    path(stop(50), "blue"),
    path(stop(60), "red"),
    dot(...at(1, 0), 6, "fill"),
    dot(...at(1, sqrt(1100)), 5, "fill-red"),
    word("60", at(0, 0)[0] - 12, at(0, 60)[1] + 6, "end r"),
    word("50", at(0, 0)[0] - 12, at(0, 50)[1] + 6, "end b"),
    word("still 33 km/h", at(1, 0)[0] + 14, at(0, 33.2)[1] - 10, "r"),
    word("the ball", at(1, 0)[0], at(0, 0)[1] + 32, "mid"),
    word("distance", 648, at(0, 0)[1] + 32, "i q end"),
    word("speed, km/h", at(0.03, 0)[0], at(0, 66)[1] + 2, "i q"),
  )
}

/** Two bent paths, each with an arrow head halfway along it. */
const twoPaths = () => {
  const [a, b]: Place[] = [
    [150, 200],
    [510, 70],
  ]
  /** A point of the curve that starts at p, is pulled towards q and s, and ends at e. */
  const along = (p: Place, q: Place, s: Place, e: Place, t: number): Place => {
    const mix = (i: 0 | 1) =>
      (1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * q[i] + 3 * (1 - t) * t * t * s[i] + t ** 3 * e[i]
    return [mix(0), mix(1)]
  }
  const out = (t: number) => along(a, [190, 60], [330, 20], b, t)
  const back = (t: number) => along(a, [300, 270], [470, 220], b, t)
  return panel(
    660,
    262,
    path(`M${a.join(" ")}C190 60 330 20 ${b.join(" ")}`, "red"),
    path(`M${a.join(" ")}C300 270 470 220 ${b.join(" ")}`, "blue"),
    arrow(out(0.5), out(0.54), "red"),
    arrow(back(0.54), back(0.5), "blue"),
    dot(...a, 5.5),
    dot(...b, 5.5),
    word("A", a[0] - 16, a[1] + 8, "end"),
    word("B", b[0] + 16, b[1] + 4),
    word("out along path 1", 250, 58, "r end"),
    word("back along path 2", 410, 252, "b"),
  )
}

/** A book on the floor, on a table of 0.80 m and on a shelf at 2.0 m. One metre is 104 high. */
const twoZeros = () => {
  const m = 104
  const floor = 270
  const y = (h: number) => floor - h * m
  const book = (x: number, h: number) => box(x, y(h) - 16, 56, 16, "wash")
  const scale = (x: number, zero: number, look: string, color: string, title: string) =>
    [
      path(`M${x} ${y(0)}V${y(2.15)}`, look),
      [0, 0.8, 2].map((h) => {
        const u = 19.6 * (h - zero)
        const text = abs(u) < 0.01 ? "0" : `${u < 0 ? "−" : ""}${abs(u).toFixed(1)} J`
        return path(`M${x - 5} ${y(h)}h10`, look) + word(text, x + 14, y(h) + 6, color)
      }),
      word(title, x, y(2.15) - 14, `mid ${color}`),
    ].flat()
  return panel(
    660,
    290,
    path(`M20 ${floor}H300`),
    path(`M150 ${y(0.8)}H246M160 ${y(0.8)}V${floor}M236 ${y(0.8)}V${floor}`),
    path(`M40 ${y(2)}H136M40 ${y(2)}V${y(1.7)}L70 ${y(2)}`),
    book(60, 2),
    book(170, 0.8),
    book(50, 0),
    [0.8, 2].map((h) => path(`M${h === 2 ? 144 : 254} ${y(h)}H360`, "faint dash")),
    scale(370, 0, "red", "r", "floor = 0"),
    scale(552, 0.8, "blue", "b", "table = 0"),
  )
}

/** U is a smooth hill and a valley. The arrows are the negative slope at each place. */
const slopeForce = () => {
  const at = plane(70, 238, 86, 40)
  const u = (x: number) => 2.5 + 1.7 * cos((x * PI) / 3)
  const f = (x: number) => ((1.7 * PI) / 3) * sin((x * PI) / 3)
  const spots = [0.75, 1.7, 3, 4.3]
  return panel(
    660,
    290,
    axes(at, 6.6, 5),
    path(curve(at, u, 0, 6.3), "strong"),
    spots.map((x) => {
      const [px, py] = at(x, u(x))
      const long = f(x) * 46
      return (
        path(line([px, py], at(x, 0)), "faint dash") +
        (abs(long) > 2 ? arrow([px, py], [px + long, py], "red") : "") +
        dot(px, py)
      )
    }),
    word("steep", at(1.7, 0)[0] + 20, at(0, u(1.7))[1] - 12, "r"),
    word("level", at(3, 0)[0], at(0, u(3))[1] - 16, "mid r"),
    word("x", at(6.6, 0)[0], at(0, 0)[1] + 28, "i q end"),
    word("U", at(0, 0)[0] + 12, at(0, 5)[1] + 8, "i q"),
  )
}

export const energy: Record<string, Drawing> = {
  "suitcase-pull": {
    description:
      "A wheeled suitcase on a level floor. The pull of 30 newtons slants up at 40 degrees. Its forward component is 23.0 newtons, along the displacement. Its upward component is 19.3 newtons, perpendicular to the displacement.",
    panels: [suitcase()],
  },
  "wagon-work": {
    description:
      "Force against position for a railway wagon. From 0 to 100 metres the force is 20 kilonewtons, an area of plus 2000 kilojoules. From 100 to 220 it is zero. From 220 to 300 it is minus 25 kilonewtons, an area of minus 2000 kilojoules below the axis.",
    panels: [wagon()],
  },
  "two-slides": {
    description:
      "Two slides that start at the same height of 2.0 metres. The straight one is 4.0 metres long, and on it are drawn the weight straight down, the normal force straight out of the slide and friction back up along it. The other slide is longer and wavy.",
    panels: [twoSlides()],
  },
  "kinetic-parabola": {
    description:
      "Kinetic energy of a car against its speed, a parabola. At 50 kilometres per hour it is 116 kilojoules. At 100 it is 463. The first step adds 116 and the second 347.",
    panels: [kineticParabola()],
  },
  "braking-distance": {
    description:
      "Speed against distance for two braking cars. The one from 50 kilometres per hour stops at the ball. The one from 60 still has 33 kilometres per hour there, and stops 44 per cent further on. Both curves fall slowly at first and steeply at the end.",
    panels: [braking()],
  },
  "two-paths": {
    description:
      "Two curved paths join A and B. An arrow leads out from A to B along the upper one, and back along the lower one.",
    panels: [twoPaths()],
  },
  "two-zeros": {
    description:
      "A book on the floor, on a table and on a shelf, with two scales beside them. With the zero at the floor the values are 0, 15.7 and 39.2 joules. With the zero at the table they are minus 15.7, 0 and 23.5 joules.",
    panels: [twoZeros()],
  },
  "slope-and-force": {
    description:
      "A potential-energy curve that falls from a hill into a valley and rises again. On the falling part the force arrows point to the right, longest where the curve is steepest. At the bottom there is no arrow. On the rising part the arrow points to the left.",
    panels: [slopeForce()],
  },
}
