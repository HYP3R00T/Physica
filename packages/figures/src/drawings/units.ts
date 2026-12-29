import { box, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

const arc = (x: number, y: number, r: number, from: number, to: number) =>
  through(
    range(0, 40).map((i): [number, number] => {
      const a = from + ((to - from) * i) / 40
      return [x + r * Math.cos(a), y - r * Math.sin(a)]
    }),
  )

const thumbs = (y: number, count: number) =>
  range(0, count - 1).map((i) => box(15 + (240 / count) * i, y, 240 / count, 26, "wash"))

/** The height of the path above the planet at its lowest, in kilometres, with 0.4 of a pixel to each. */
const pass = (km: number) => {
  const low = 172 - km * 0.4
  return through(range(-120, 120, 6).map((x): [number, number] => [135 + x, low - (x * x) / 190]))
}

const PREFIXES = [
  ["nm", "nano", -9],
  ["µm", "micro", -6],
  ["mm", "milli", -3],
  ["m", "", 0],
  ["km", "kilo", 3],
  ["Mm", "mega", 6],
  ["Gm", "giga", 9],
] as const
const half = (list: readonly (typeof PREFIXES)[number][], from: number) => {
  const at = (power: number) => 30 + ((power - from) / 9) * 370
  return panel(
    430,
    120,
    path(`M${at(from)} 52H${at(from + 9)}`),
    range(from, from + 9).map((power) => path(`M${at(power)} 52v${power % 3 ? 5 : 10}`)),
    list.flatMap(([sign, name, power]) => [
      word(sign, at(power), 36, `mid${power === 0 ? " r" : ""}`),
      word(`10<tspan class="up" dy="-6">${String(power).replace("-", "−")}</tspan>`, at(power), 84, "mid q"),
      word(name, at(power), 110, "mid i q"),
    ]),
  )
}

export const units: Record<string, Drawing> = {
  "two-thumbs": {
    description: "A red line. Five wide thumbs fit along the top of it, and six narrower ones along the bottom.",
    panels: [
      panel(
        270,
        150,
        word("yours: 5", 15, 22, "q"),
        thumbs(34, 5),
        path("M15 72H255", "red"),
        thumbs(84, 6),
        word("your friend’s: 6", 15, 134, "q"),
      ),
    ],
  },
  "mars-orbiter": {
    description:
      "Two paths bend past the surface of Mars. The planned one, dashed, passes 226 km above it. The red one passes 57 km above it.",
    panels: [
      panel(
        270,
        210,
        path(`${arc(135, 772, 600, Math.PI / 2 - 0.23, Math.PI / 2 + 0.23)}L0 210H270Z`, "wash"),
        path(pass(226), "dash"),
        path(pass(57), "red"),
        path("M135 172v-90.4", "thin"),
        word("226 km", 143, 116),
        word("57 km", 143, 168, "r"),
      ),
    ],
  },
  "square-metre": {
    description: "A square metre with each side cut into ten. One of the hundred small squares is marked.",
    panels: [
      panel(
        270,
        250,
        box(40, 10, 200, 200, "wash"),
        path(
          range(1, 9)
            .map((i) => `M${40 + i * 20} 10v200M40 ${10 + i * 20}h200`)
            .join(""),
          "thin",
        ),
        box(40, 10, 200, 200),
        box(40, 190, 20, 20, "fill-red"),
        word("1 m", 140, 238, "mid"),
        word("10 cm", 50, 238, "r mid"),
        word("1 m", 0, 115),
      ),
    ],
  },
  "two-wheels": {
    description:
      "Two circles share a centre, one twice as wide as the other. The same angle cuts an arc from each. The outer arc is twice as long.",
    panels: [
      panel(
        270,
        250,
        [55, 110].map((r) => path(arc(118, 125, r, 0, Math.PI * 2), "thin")),
        path(`M228 125H118L${118 + 110 * Math.cos(1.2)} ${125 - 110 * Math.sin(1.2)}`),
        [55, 110].map((r) => path(arc(118, 125, r, 0, 1.2), "red")),
        word("12 cm", 164, 86, "r"),
        word("24 cm", 200, 36, "r"),
        word("10 cm", 145, 148, "mid"),
        word("20 cm", 132, 62, "end"),
        dot(118, 125, 3),
      ),
    ],
  },
  prefixes: {
    description:
      "A line of powers of ten in metres, from ten to the minus nine to ten to the nine. A prefix stands at every third power: nano, micro, milli, then kilo, mega and giga.",
    wide: true,
    panels: [half(PREFIXES.slice(0, 4), -9), half(PREFIXES.slice(3), 0)],
  },
}
