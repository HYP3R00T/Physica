// Drawings for the second half of "Work and energy": gravitation, springs, energy accounts and energy diagrams.
import { curve, line, plane } from "./curves.ts"
import { arrow, box, type Drawing, dot, panel, path, range, word } from "./ink.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin, sqrt } = Math
const RIGHT = PI / 180

/** Arrows at one and at two radii. The longest is 56, and the others fall with the square of the distance. */
const earthField = () => {
  const [cx, cy, R] = [240, 210, 62]
  const place = (r: number, angle: number): Place => [cx + r * cos(angle * RIGHT), cy - r * sin(angle * RIGHT)]
  const ring = (times: number, turn: number) =>
    range(0, 7).map((i) => {
      const angle = turn + i * 45
      const start = place(R * times + 56 / times ** 2, angle)
      return arrow(start, place(R * times, angle), "red")
    })
  return panel(
    660,
    420,
    dot(cx, cy, R, "wash"),
    dot(cx, cy, R * 2, "faint dash"),
    ring(1, 0),
    ring(2, 22.5),
    word("Earth", cx, cy + 6, "mid"),
    word("ground, 9.8 N/kg", cx + 150, cy + 52),
    word("twice as far, 2.5 N/kg", cx + 110, cy + 176),
    path(`M${cx + 146} ${cy + 46}L${cx + 90} ${cy + 6}M${cx + 104} ${cy + 164}L${cx + 58} ${cy + 130}`, "faint"),
  )
}

/** 0.0027 and 0.0059 N/kg at a right angle. One thousandth is 40 long. */
const twoFields = () => {
  const n = 40
  const moon: Place = [238, 60]
  const [earth, sun] = [2.7 * n, 5.93 * n]
  return panel(
    660,
    250,
    path(line([moon[0] + sun, moon[1]], [moon[0] + sun, moon[1] + earth], [moon[0], moon[1] + earth]), "faint dash"),
    arrow(moon, [moon[0], moon[1] + earth], "blue"),
    arrow(moon, [moon[0] + sun, moon[1]], "blue"),
    arrow(moon, [moon[0] + sun, moon[1] + earth], "red"),
    dot(...moon, 9, "wash"),
    word("Moon", moon[0] - 18, moon[1] + 6, "end"),
    word("Earth’s, 0.0027", moon[0] - 14, moon[1] + earth / 2 + 14, "b end"),
    word("Sun’s, 0.0059", moon[0] + sun / 2, moon[1] - 16, "b mid"),
    word("sum, 0.0065", moon[0] + sun + 14, moon[1] + earth + 6, "r"),
    word("to the Earth", moon[0], moon[1] + earth + 34, "mid q"),
    word("to the Sun", moon[0] + sun + 14, moon[1] + 6, "q"),
  )
}

/** −62.6 / r in MJ, with r in Earth radii, and the straight line mgh from the ground. */
const gravityWell = () => {
  const at = plane(110, 60, 100, 3.6)
  const u = (r: number) => -62.6 / r
  return panel(
    660,
    340,
    path(line(at(0, 6), at(0, -70))),
    path(line(at(0, 0), at(5.35, 0))),
    path(line(at(1, 0), at(1, -62.6), at(0, -62.6)), "faint dash"),
    path(line(at(1, -62.6), at(1.95, -62.6 + 62.6 * 0.95)), "blue dash"),
    path(curve(at, u, 1, 5.3), "red"),
    dot(...at(1, -62.6)),
    dot(...at(2, -31.3)),
    [1, 2, 3, 4, 5].map(
      (r) => path(`M${at(r, 0).join(" ")}v-6`) + word(r === 1 ? "R" : `${r}R`, at(r, 0)[0], at(0, 0)[1] - 14, "mid q"),
    ),
    word("0", at(0, 0)[0] - 12, at(0, 0)[1] + 6, "end q"),
    word("−62.6", at(0, 0)[0] - 12, at(0, -62.6)[1] + 6, "end"),
    word("ground", at(1, 0)[0] + 14, at(0, -62.6)[1] + 14),
    word("mgh", at(1.7, 0)[0] - 8, at(0, -14)[1], "b i end"),
    word("−GMm/r", at(2.5, 0)[0], at(0, -31)[1] + 8, "r i"),
    word("U, MJ", at(0, 0)[0] + 12, at(0, -70)[1] + 4, "i q"),
    word("distance from the centre", 648, at(0, -56)[1], "i q end"),
  )
}

const shellRing = () => {
  const [cx, cy, a] = [180, 150, 112]
  const P: Place = [570, cy]
  const at = (t: number): Place => [cx + a * cos(t), cy - a * sin(t)]
  const [t, step] = [42 * RIGHT, 7 * RIGHT]
  const oval = (angle: number, look: string) => {
    const [x, y] = at(angle)
    return `<ellipse class="${look}" cx="${x.toFixed(1)}" cy="${cy}" rx="${((cy - y) * 0.16).toFixed(1)}" ry="${(cy - y).toFixed(1)}" fill="none" stroke="var(--red)" stroke-width="2"/>`
  }
  const top = at(t + step / 2)
  return panel(
    660,
    300,
    dot(cx, cy, a, ""),
    oval(t, ""),
    oval(t + step, ""),
    path(line([cx, cy], P), "faint dash"),
    path(line([cx, cy], top)),
    path(line(top, P), "blue"),
    path(`M${cx + 34} ${cy}A34 34 0 0 0 ${cx + 34 * cos(t)} ${cy - 34 * sin(t)}`, "faint"),
    dot(cx, cy),
    dot(...P, 5.5),
    word("a", (cx + top[0]) / 2 - 12, (cy + top[1]) / 2, "i end"),
    word("θ", cx + 42, cy - 9, "i"),
    word("s", (top[0] + P[0]) / 2 + 6, (top[1] + P[1]) / 2 - 12, "i b"),
    word("r", 400, cy + 26, "i"),
    word("P", P[0] + 14, P[1] + 7),
    word("ring", top[0] + 6, top[1] - 16, "r"),
  )
}

/** ½ · 400 · x² in joules, with x in centimetres. */
const springParabola = () => {
  const at = plane(330, 256, 22, 78)
  const u = (x: number) => 200 * (x / 100) ** 2
  return panel(
    660,
    306,
    path(line(at(-13, 0), at(13, 0))),
    path(line(at(0, 0), at(0, 2.9))),
    [-10, 10].map((x) => path(line(at(x, 0), at(x, 2)), "faint dash")),
    [-5, 5].map((x) => path(line(at(x, 0), at(x, 0.5)), "faint dash")),
    path(curve(at, u, -11.4, 11.4), "strong"),
    [-10, 10].map((x) => dot(...at(x, 2), 5, "fill-red")),
    [-5, 5].map((x) => dot(...at(x, 0.5))),
    [-10, -5, 5, 10].map(
      (x) =>
        path(`M${at(x, 0).join(" ")}v6`) + word(String(x).replace("-", "−"), at(x, 0)[0], at(x, 0)[1] + 26, "mid q"),
    ),
    word("2.0 J", at(10, 0)[0] + 14, at(0, 2)[1] + 8, "r"),
    word("0.50 J", at(5, 0)[0] + 14, at(0, 0.5)[1] + 10),
    word("squeezed", at(-4, 0)[0], at(0, 1.7)[1], "q mid"),
    word("stretched", at(4, 0)[0], at(0, 1.7)[1], "q mid"),
    word("U", at(0, 0)[0] + 12, at(0, 2.9)[1] + 8, "i q"),
    word("x, cm", 650, at(0, 0)[1] + 26, "i q end"),
  )
}

/** The ball of 0.15 kg, thrown at 14 m/s: 14.7 J at every height. One joule is 26 long. */
const energyBars = () => {
  const [left, n] = [130, 26]
  return panel(
    660,
    300,
    range(0, 4).map((i) => {
      const [h, y] = [i * 2.5, 236 - i * 48]
      const u = 1.47 * h
      const k = 14.7 - u
      return [
        word(`${h} m`, left - 16, y + 21, "end"),
        u > 0 ? box(left, y, u * n, 30, "wash") : "",
        k > 0.01
          ? `<rect x="${(left + u * n).toFixed(1)}" y="${y}" width="${(k * n).toFixed(1)}" height="30" style="fill:var(--red);stroke:none"/>`
          : "",
        word(k > 0.01 ? `${(14 * sqrt(1 - h / 10)).toFixed(1)} m/s` : "0 m/s", left + 14.7 * n + 16, y + 21, "q"),
      ].join("")
    }),
    word("height", left - 16, 26, "i q end"),
    word("potential", left, 26, "q"),
    word("kinetic", left + 14.7 * n, 26, "r end"),
    word("speed", left + 14.7 * n + 16, 26, "i q"),
  )
}

const pairs = () => {
  const cluster = (cx: number, cy: number, r: number, count: number, turn: number, name: string) => {
    const spots: Place[] = range(0, count - 1).map((i) => {
      const angle = ((turn + (360 * i) / count) * PI) / 180
      return [cx + r * cos(angle), cy - r * sin(angle)]
    })
    return [
      spots.flatMap((p, i) => spots.slice(i + 1).map((q) => path(line(p, q), "red"))),
      spots.map((p) => dot(...p, 9)),
      word(name, cx, 232, "mid"),
    ].flat()
  }
  return panel(
    660,
    246,
    cluster(180, 116, 86, 3, 90, "3 particles, 3 pairs"),
    cluster(480, 104, 88, 4, 45, "4 particles, 6 pairs"),
  )
}

/** Slides of 5 m height, one at 30°, one at 60° and then level. One metre is 58 long. Dots every quarter of a second. */
const slideRace = () => {
  const m = 58
  const g = 9.8
  const [x0, top] = [96, 40]
  const at = (x: number, down: number): Place => [x0 + x * m, top + down * m]
  const straight = (t: number) => {
    const s = 0.5 * g * 0.5 * t * t
    return at(s * cos(30 * RIGHT), s * 0.5)
  }
  const [a, long] = [g * sin(60 * RIGHT), 5 / sin(60 * RIGHT)]
  const v = sqrt(2 * a * long)
  const t1 = v / a
  const steep = (t: number) => {
    if (t > t1) return at(long * 0.5 + v * (t - t1), 5)
    const s = 0.5 * a * t * t
    return at(s * 0.5, s * sin(60 * RIGHT))
  }
  const end = at(10 * cos(30 * RIGHT), 5)
  return panel(
    660,
    396,
    path(`M56 ${top}H${x0}`),
    path(line(at(0, 0), end), "blue"),
    path(line(at(0, 0), at(long * 0.5, 5), end), "red"),
    range(1, 8).map((i) => dot(...straight(i / 4), 5)),
    range(1, 7).map((i) => dot(...steep(i / 4), 5, "fill-red")),
    word("straight, 2.0 s", straight(1.45)[0] + 16, straight(1.45)[1] - 14, "b"),
    word("steep first, 1.75 s", at(long * 0.5, 0)[0] + 20, end[1] + 34, "r"),
    word("5.0 m", x0 - 4, top + 160, "end q"),
    path(`M${x0 + 4} ${top + 10}V${end[1] - 4}`, "faint"),
  )
}

/** U = 3x² − x³ and the level E = 2, which it meets at 1 − √3, 1 and 1 + √3. */
const energyCurve = () => {
  const at = plane(210, 276, 118, 44)
  const u = (x: number) => 3 * x * x - x ** 3
  const [a, b, c] = [1 - sqrt(3), 1, 1 + sqrt(3)]
  const shade = `${line(at(b, 2))}${curve(at, u, b, c).replace("M", "L")}Z`
  return panel(
    660,
    360,
    path(line(at(-1.35, 0), at(3.6, 0))),
    path(line(at(0, 0), at(0, 5.7))),
    path(shade, "wash"),
    [a, b, c].map((x) => path(line(at(x, 0), at(x, 2)), "faint dash")),
    path(curve(at, u, -1.12, 3.12), "strong"),
    path(line(at(-1.35, 2), at(3.6, 2)), "red"),
    arrow(at(0.12, 0), at(0.12, 2), "blue"),
    [a, b, c].map((x) => dot(...at(x, 2), 5.5, "fill-red")),
    word("E = 2 J", 650, at(0, 2)[1] - 12, "r end"),
    word("forbidden", at(1.9, 0)[0], at(0, 2.35)[1], "mid"),
    ...[
      [a, "−0.73"],
      [b, "1"],
      [2, "2"],
      [c, "2.73"],
    ].map(([x, name]) => word(String(name), at(Number(x), 0)[0], at(0, 0)[1] + 28, "mid q")),
    word("x, m", 650, at(0, 0)[1] + 58, "i q end"),
    word("U, J", at(0, 0)[0] + 12, at(0, 5.6)[1] + 8, "i q"),
    path(line(at(-0.05, 4), at(0.05, 4))),
    word("4", at(0, 0)[0] + 14, at(0, 4)[1] + 6, "q"),
  )
}

const threeEquilibria = () => {
  const y = 130
  const one = (cx: number, bend: number, name: string, away: number) => {
    const shape = (x: number) => y - bend * (x / 80) ** 2 * 60
    const ball = (x: number, look: string) => dot(cx + x, shape(x) - 11, 10, look)
    const force = (side: number) => {
      const x = side * 46
      const from: Place = [cx + x, shape(x) - 11]
      return ball(x, "faint dash") + (away ? arrow(from, [from[0] + side * away * 34, from[1]], "red") : "")
    }
    return [
      path(
        range(-80, 80, 5)
          .map((x, i) => `${i ? "L" : "M"}${cx + x} ${shape(x).toFixed(1)}`)
          .join(""),
        "strong",
      ),
      force(-1),
      force(1),
      ball(0, "fill"),
      word(name, cx, 232, "mid"),
    ]
  }
  return panel(660, 246, one(110, 1, "stable", -1), one(330, -1, "unstable", 1), one(550, 0, "neutral", 0))
}

export const wells: Record<string, Drawing> = {
  "earth-field": {
    description:
      "The Earth with eight arrows at the ground and eight at twice the distance from the centre. All point to the centre. Those at the ground stand for 9.8 newtons per kilogram, and the others, a quarter as long, for 2.5.",
    panels: [earthField()],
  },
  "two-fields": {
    description:
      "Two arrows from the Moon at a right angle: the field of the Earth, 0.0027 newtons per kilogram, and that of the Sun, 0.0059. Their sum is the diagonal, 0.0065, which points mostly towards the Sun.",
    panels: [twoFields()],
  },
  "gravity-well": {
    description:
      "Potential energy of one kilogram against the distance from the Earth's centre. At the ground it is minus 62.6 megajoules. At twice the distance it is half of that, and further out it rises ever more slowly towards zero. A dashed straight line, mgh, touches the curve at the ground and leaves it quickly.",
    panels: [gravityWell()],
  },
  "shell-ring": {
    description:
      "A sphere of radius a with a narrow ring on it. A line of length r joins the centre to the point P outside. The angle between this line and the radius to the ring is theta. A line of length s joins the ring to P.",
    panels: [shellRing()],
  },
  "spring-parabola": {
    description:
      "Elastic potential energy against displacement, a parabola with its lowest point at zero. At 5 centimetres on either side it is 0.50 joules, and at 10 centimetres on either side 2.0 joules.",
    panels: [springParabola()],
  },
  "energy-bars": {
    description:
      "Five equally long bars for the heights 0, 2.5, 5, 7.5 and 10 metres. At the bottom the bar is all kinetic energy, halfway up it is half and half, and at the top it is all potential energy. The speeds are 14.0, 12.1, 9.9, 7.0 and 0 metres per second.",
    panels: [energyBars()],
  },
  pairs: {
    description:
      "Three dots joined by three lines, and four dots at the corners of a square joined by six lines, four sides and two diagonals.",
    panels: [pairs()],
  },
  "slide-race": {
    description:
      "Two slides from the same start, 5.0 metres high, to the same end. One is straight and takes 2.0 seconds. The other falls steeply, then runs level, and takes 1.75 seconds. Dots every quarter of a second lie further apart where the riders are faster.",
    panels: [slideRace()],
  },
  "energy-curve": {
    description:
      "Potential energy against position: a dip at 0, a hill of 4 joules at 2 metres, and a long fall beyond it. A level line at 2 joules meets the curve at minus 0.73, 1 and 2.73 metres. Between the last two the curve is above the line, and that region is marked as forbidden. In the dip, the gap between curve and line is the kinetic energy.",
    panels: [energyCurve()],
  },
  "three-equilibria": {
    description:
      "A ball at the bottom of a bowl, on top of a dome and on a level floor. Beside its place, the arrows in the bowl point back to it, those on the dome point away from it, and on the floor there are none.",
    panels: [threeEquilibria()],
  },
}
