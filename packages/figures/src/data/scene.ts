import { type At, clamp, color, fixed, lerp, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"
import { BAND, fitted, mean, type Pair, SPRING, squares } from "./readings.ts"

type Memory = { written: Pair[]; again: number[] }

const REPEATS = [
  17.9, 18.1, 18.2, 17.9, 18.1, 18.0, 18.0, 18.2, 17.9, 18.1, 17.8, 18.0, 18.1, 17.9, 18.3, 18.0, 18.1, 17.9, 18.0,
  18.0,
]

const BEST = fitted(SPRING)
const BEST_BAND = fitted(BAND)
const LEAST = squares(SPRING, BEST.slope, BEST.lift)
const spread = (all: number[]) => (all.length > 1 ? (Math.max(...all) - Math.min(...all)) / 2 : 0)
const reading = (mass: number) => SPRING.find(([x]) => x === mass)?.[1] ?? 0

function draw(sheet: Sheet, frame: FlatFrame<Memory>) {
  const { values, memory, room, on, ease, view } = frame
  const { width: W, height: H, small } = room
  const big = small ? 16 : 19

  sheet.layer(on("spring"), () => {
    const x = W * 0.42
    const top = H * 0.1
    const cm = (H * 0.68) / 25
    const mass = ease("mass", values.mass, 6)
    const end = top + (12 + 0.04 * mass) * cm
    sheet.line(
      [
        [x - 70, top],
        [x + 70, top],
      ],
      color.ink,
      4,
    )
    const turns = 11
    const wire: At[] = Array.from({ length: 221 }, (_, i) => {
      const k = i / 220
      const inner = clamp((k - 0.05) / 0.9)
      return [x + Math.sin(inner * turns * Math.PI * 2) * 17, lerp(top, end, k)]
    })
    sheet.line(wire, color.ink, 2)
    const size = 22 + Math.cbrt(mass) * (small ? 4 : 5.5)
    sheet.line(
      [
        [x, end],
        [x, end + 10],
      ],
      color.ink,
      2,
    )
    sheet.box(x - size / 2, end + 10, size, size * 0.8, color.wash, color.ink)
    sheet.write(`${values.mass} g`, x, end + 10 + size * 0.4, { size: small ? 14 : 16, color: color.ink, plain: true })
    const rule = x + (small ? 66 : 96)
    sheet.box(rule, top, 46, 25.5 * cm, color.ground, color.quiet)
    for (let i = 0; i <= 25; i += 1) {
      const y = top + i * cm
      const five = i % 5 === 0
      sheet.line(
        [
          [rule, y],
          [rule + (five ? 16 : 9), y],
        ],
        color.quiet,
        1,
      )
      if (five && i) sheet.write(String(i), rule + 31, y, { size: 14, plain: true })
    }
    sheet.line(
      [
        [x + 4, end],
        [rule, end],
      ],
      color.red,
      1.6,
      [4, 4],
    )
    sheet.write(`${reading(values.mass).toFixed(1)} cm`, rule + 56, end, {
      size: big + 2,
      color: color.red,
      align: "left",
    })
  })

  sheet.layer(on("repeat"), () => {
    const wide = Math.min(W - 60, 560)
    const left = (W - wide) / 2
    const base = H * 0.68
    const at = (cm: number) => lerp(left, left + wide, (cm - 17.45) / 1.1)
    const all = memory.again
    const [middle, half] = [ease("mean", mean(all), 6), ease("half", spread(all), 6)]
    const top = base - H * 0.42
    sheet.box(at(middle - half), top, at(middle + half) - at(middle - half), base - top, color.wash)
    sheet.line(
      [
        [at(middle), top - 14],
        [at(middle), base],
      ],
      color.red,
      2,
    )
    sheet.write("mean", at(middle), top - 30, { size: big, color: color.red })
    sheet.line(
      [
        [left, base],
        [left + wide, base],
      ],
      color.ink,
      1.3,
    )
    for (let mm = 175; mm <= 185; mm += 1) {
      const x = at(mm / 10)
      sheet.line(
        [
          [x, base],
          [x, base + (mm % 5 ? 6 : 12)],
        ],
        color.quiet,
        1,
      )
      if (!small || mm % 5 === 0) sheet.write((mm / 10).toFixed(1), x, base + 26, { size: small ? 13 : 15 })
    }
    sheet.write("length, cm", left + wide, base + 54, { italic: true, align: "right" })
    const heaps: Record<number, number> = {}
    const r = small ? 6 : 9
    for (const cm of all) {
      heaps[cm] = (heaps[cm] ?? 0) + 1
      sheet.dot(at(cm), base - 4 - (heaps[cm] * 2.3 - 1.1) * r, r, color.blue)
    }
  })

  const graph = on("graph", "fit", "read", "left")
  sheet.layer(graph, () => {
    const two = ease("two", view === "left" ? 1 : 0, 6)
    const ask = ease("reach", view === "read" ? 1 : 0, 6)
    const zero = ease("zero", view === "graph" && values.axes === 0 ? 0 : 1, 5)
    const axes = {
      x: small ? 50 : 96,
      right: W - (small ? 20 : 60),
      top: H * lerp(0.16, 0.12, two),
      base: H * lerp(small ? 0.78 : 0.8, 0.5, two),
    }
    const [x1, x2] = [lerp(40, 0, zero), lerp(lerp(310, 330, zero), 410, ask)]
    const [y1, y2] = [lerp(13.4, 0, zero), lerp(lerp(24.4, 26, zero), 30, ask)]
    const across = (g: number) => lerp(axes.x, axes.right, (g - x1) / (x2 - x1))
    const up = (cm: number) => lerp(axes.base, axes.top, (cm - y1) / (y2 - y1))
    sheet.axes(axes, "mass, g", "length, cm")
    for (const g of [0, 100, 200, 300, 400]) if (g >= x1 && g <= x2) sheet.tick(String(g), across(g), axes)
    for (const cm of zero > 0.5 ? [0, 10, 20] : [14, 16, 18, 20, 22, 24])
      if (cm >= y1 - 0.01) sheet.tick(String(cm), up(cm), axes, "beside")

    const band = view === "left" && values.thing === 1
    const mix = ease("band", band ? 1 : 0, 6)
    const pairs = SPRING.map(([g, cm], i): Pair => [g, lerp(cm, BAND[i][1], mix)])
    const best = { slope: lerp(BEST.slope, BEST_BAND.slope, mix), lift: lerp(BEST.lift, BEST_BAND.lift, mix) }
    const fit = view === "fit"
    const slope = ease("slope", fit ? values.slope : best.slope, 12)
    const lift = ease("lift", fit ? values.lift : best.lift, 12)
    const line = (g: number) => lift + slope * g

    sheet.layer(on("fit", "read", "left"), () => {
      const end = Math.min(x2, (y2 - lift) / Math.max(slope, 0.0001))
      sheet.part("line", () => {
        sheet.line(
          [
            [across(x1), up(line(x1))],
            [across(ask > 0.5 ? Math.min(end, 300) : end), up(line(ask > 0.5 ? Math.min(end, 300) : end))],
          ],
          color.red,
          2.6,
        )
        // Beyond the readings the line is only a hope.
        if (ask > 0.5)
          sheet.line(
            [
              [across(300), up(line(300))],
              [across(end), up(line(end))],
            ],
            color.red,
            2,
            [5, 6],
          )
      })
      sheet.part("sticks", () => {
        for (const [g, cm] of pairs)
          sheet.line(
            [
              [across(g), up(cm)],
              [across(g), up(line(g))],
            ],
            color.blue,
            3,
          )
      })
    })
    for (const [g, cm] of pairs) sheet.dot(across(g), up(cm), small ? 4.5 : 5.5)

    sheet.layer(on("read"), () => {
      const g = ease("ask", values.ask, 12)
      const place: At = [across(g), up(line(g))]
      sheet.line([[across(g), axes.base], place, [axes.x, place[1]]], color.blue, 1.6, [5, 5])
      sheet.ring(...place, 7, color.blue)
      sheet.write(`${(BEST.lift + BEST.slope * values.ask).toFixed(1)} cm`, place[0] - 12, place[1] - 24, {
        size: big,
        color: color.blue,
        align: "right",
      })
    })

    sheet.layer(on("left"), () => {
      const [top, base] = [H * (small ? 0.64 : 0.66), H * 0.9]
      const mid = (top + base) / 2
      const tall = (base - top) / 2 / 1.05
      sheet.line(
        [
          [axes.x, top],
          [axes.x, base],
        ],
        color.ink,
        1,
      )
      sheet.line(
        [
          [axes.x, mid],
          [axes.right, mid],
        ],
        color.red,
        2,
      )
      sheet.write("distance from the line, cm", axes.x - 2, top - 16, { italic: true, align: "left" })
      for (const cm of [-1, 0, 1])
        sheet.write(fixed(cm, 0), axes.x - 10, mid - cm * tall, { size: small ? 13 : 15, align: "right" })
      const dots = pairs.map(([g, cm]): At => [across(g), mid - (cm - line(g)) * tall])
      sheet.layer(mix, () => sheet.line(dots, color.edge, 1.5))
      for (const [x, y] of dots) {
        sheet.line(
          [
            [x, mid],
            [x, y],
          ],
          color.blue,
          3,
        )
        sheet.dot(x, y, 5)
      }
    })
  })
}

export const data: FlatScene<Memory> = {
  flat: true,
  values: { mass: 150, axes: 0, slope: 0.02, lift: 14, ask: 175, thing: 0 },
  views: { spring: {}, repeat: {}, graph: {}, fit: {}, read: {}, left: {} },
  memory: () => ({ written: [], again: REPEATS.slice(0, 2) }),
  draw,
  readouts: {
    write: () => "Write down the length",
    note: (_, { written }) =>
      written.length
        ? `Written down: ${written.map(([g, cm]) => `${g} g, ${cm.toFixed(1)} cm`).join("; ")}.`
        : "Nothing written down yet.",
    again: (_, { again }) => (again.length >= REPEATS.length ? "Start over" : "Measure it again"),
    count: (_, { again }) => String(again.length),
    mean: (_, { again }) => mean(again).toFixed(2),
    spread: (_, { again }) => (again.length > 1 ? spread(again).toFixed(1) : "unknown"),
    last: (_, { again }) => `${again[again.length - 1].toFixed(1)} cm`,
    slope: ({ slope }) => `${slope.toFixed(3)} cm/g`,
    lift: ({ lift }) => `${lift.toFixed(1)} cm`,
    squares: ({ slope, lift }) => {
      const now = squares(SPRING, slope, lift)
      const close = now < LEAST * 1.6
      return `The squares add up to ${now.toFixed(now < 1 ? 2 : 1)} cm². ${close ? "It hardly gets better than this." : now < 1.5 ? "Very close." : "It can be a lot less."}`
    },
    asked: ({ ask }) => `${(BEST.lift + BEST.slope * ask).toFixed(1)} cm`,
    inside: ({ ask }) =>
      ask > 300
        ? "This is beyond the last reading. The line can't promise that the spring goes on like this. Enough weight will ruin it."
        : ask < 50
          ? "This is below the first reading, so you are trusting the line where nobody looked."
          : "This lies between readings, so the line is on safe ground.",
    pattern: ({ thing }) =>
      thing
        ? "Below, above, above, above, above, below. The dots form an arch. A rubber band doesn't follow a straight line, however well one seems to fit."
        : "Some above, some below, with no pattern, and about a millimetre at most. That is just the scatter you get from reading a ruler. The line has caught everything else.",
  },
  tasks: {
    close: ({ values }) => {
      const now = squares(SPRING, values.slope, values.lift)
      return { done: now < 0.5, says: `Now they add up to ${now.toFixed(2)} cm²` }
    },
  },
  press: {
    write: ({ values, memory }) => {
      const pair: Pair = [values.mass, reading(values.mass)]
      memory.written = [...memory.written.filter(([g]) => g !== pair[0]), pair].toSorted(([a], [b]) => a - b)
    },
    again: ({ memory }) => {
      memory.again =
        memory.again.length >= REPEATS.length ? REPEATS.slice(0, 2) : REPEATS.slice(0, memory.again.length + 1)
    },
    best: ({ values }) => {
      values.slope = Number(BEST.slope.toFixed(3))
      values.lift = Number(BEST.lift.toFixed(1))
    },
  },
}
