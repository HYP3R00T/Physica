import { arrow, box, type Drawing, dot, panel, path, range, word } from "./ink.ts"

const ten = (power: number, x: number, y: number) =>
  word(`10<tspan class="up" dy="-6">${String(power).replace("-", "−")}</tspan>`, x, y, "mid q")

/** The names stand at four heights, 1 the highest, so that they never run into each other. */
type Mark = [name: string, power: number, row: 1 | 2 | 3 | 4]
const ruler = (title: string, from: number, to: number, step: number, marks: Mark[]) => {
  const at = (power: number) => 24 + ((power - from) / (to - from)) * 382
  return panel(
    430,
    222,
    word(title, 24, 20, "i q"),
    path("M24 166H406"),
    range(Math.ceil(from / step) * step, to, step).map(
      (power) => path(`M${at(power)} 166v8`) + ten(power, at(power), 200),
    ),
    marks.flatMap(([name, power, row]) => {
      const x = at(power)
      const y = 26 + row * 27
      return [path(`M${x} 166V${y + 8}`, "thin"), dot(x, 166), word(name, x, y, x < 90 ? "" : x > 340 ? "end" : "mid")]
    }),
  )
}

const breaths = () => {
  const at = (power: number) => 30 + power * 60
  const pieces: [string, number, string][] = [
    ["15 a minute", Math.log10(15), "red"],
    ["525 600 minutes a year", Math.log10(525600), "blue"],
    ["75 years", Math.log10(75), "red"],
  ]
  let from = 0
  const arrows = pieces.map(([name, size, look], i) => {
    const y = 160 - i * 48
    const [a, z] = [at(from), at(from + size)]
    from += size
    return (
      path(`M${z} ${y}V206`, "thin dash") +
      arrow([a, y], [z, y], look) +
      word(name, i ? (a + z) / 2 : a, y - 12, i ? "mid" : "")
    )
  })
  return panel(
    660,
    250,
    path("M30 206H630"),
    range(0, 10).map((power) => path(`M${at(power)} 206v7`) + (power % 2 ? "" : ten(power, at(power), 240))),
    arrows,
  )
}

/** A block whose sides are twice as long: eight times the weight on four times the base. */
const block = (x: number, n: number) => {
  const [s, o] = [46 * n, 15 * n]
  const y = 150
  const cuts = range(1, n - 1)
    .filter((i) => i > 0 && i < n)
    .map((i) => i / n)
  return [
    box(x, y - s, s, s, "wash"),
    path(
      cuts
        .map(
          (k) =>
            `M${x + k * s} ${y}v${-s}l${o} ${-o * 0.8}M${x} ${y - k * s}h${s}l${o} ${-o * 0.8}M${x + k * o} ${y - s - k * o * 0.8}h${s}v${s}`,
        )
        .join(""),
      "faint",
    ),
    box(x, y - s, s, s),
    path(`M${x} ${y - s}l${o} ${-o * 0.8}h${s}l${-o} ${o * 0.8}M${x + s} ${y}l${o} ${-o * 0.8}v${-s}`),
    path(`M${x} ${y}h${s}`, "red"),
  ]
}

export const scales: Record<string, Drawing> = {
  "times-and-masses": {
    description:
      "Two rulers of powers of ten. Times run from light crossing an atom, ten to the minus 18 seconds, past a heartbeat, a day and a life to the age of the universe, ten to the 18 seconds. Masses run from an electron, ten to the minus 30 kilograms, past a grain of sand, a person and the Earth to the Sun, ten to the 30.",
    wide: true,
    panels: [
      ruler("time, s", -20, 20, 10, [
        ["light crosses an atom", -18, 1],
        ["a heartbeat", 0, 3],
        ["a day", 5, 4],
        ["age of the universe", 18, 2],
      ]),
      ruler("mass, kg", -32, 32, 10, [
        ["an electron", -30, 1],
        ["a grain of sand", -6, 2],
        ["you", 2, 4],
        ["the Earth", 25, 3],
        ["the Sun", 30, 2],
      ]),
    ],
  },
  "breaths-in-a-life": {
    description:
      "Three arrows lie end to end on a ruler of powers of ten: 15 breaths a minute, 525 600 minutes a year, 75 years. They end a little short of ten to the nine.",
    panels: [breaths()],
  },
  "doubled-block": {
    description:
      "A small block, and one twice as wide, deep and high. The large one holds eight of the small ones and stands on the area of four.",
    panels: [
      panel(270, 200, block(10, 1), block(130, 2), word("1", 33, 186, "mid"), word("8 blocks, on 4", 178, 186, "mid")),
    ],
  },
}
