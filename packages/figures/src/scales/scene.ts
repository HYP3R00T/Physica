import { type At, clamp, color, fixed, lerp, raised, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"

type Thing = [name: string, power: number, here?: boolean]

/** Each with its nearest power of ten, in metres, seconds and kilograms. */
const THINGS: { things: Thing[]; unit: string; from: number; to: number }[] = [
  {
    unit: "m",
    from: -11,
    to: 10,
    things: [
      ["an atom", -10],
      ["paper, edge on", -4],
      ["you", 0, true],
      ["a high mountain", 4],
      ["the Earth", 7],
      ["the Sun", 9],
    ],
  },
  {
    unit: "s",
    from: -20,
    to: 19,
    things: [
      ["light crosses an atom", -18],
      ["light crosses a room", -8],
      ["a heartbeat", 0, true],
      ["a day", 5],
      ["a life", 9],
      ["age of the universe", 18],
    ],
  },
  {
    unit: "kg",
    from: -32,
    to: 32,
    things: [
      ["an electron", -30],
      ["a proton", -27],
      ["a grain of sand", -6],
      ["you", 2, true],
      ["the Earth", 25],
      ["the Sun", 30],
    ],
  },
]
const MINUTES = 525600
const lives = (values: { [name: string]: number }) => values.pace * MINUTES * values.years
const TEN = [1, 10, 100, 1000]

/** 4.7 × 10⁸, with one decimal. */
const science = (value: number) => {
  let power = Math.floor(Math.log10(value))
  let front = Number((value / 10 ** power).toFixed(1))
  if (front === 10) [front, power] = [1, power + 1]
  return `${fixed(front)} × 10${raised(power)}`
}
const count = (value: number) =>
  value < 1000 ? fixed(value, value % 1 ? 1 : 0) : Math.round(value).toLocaleString("en").replace(",", " ")

/** A person standing at x, h tall, drawn as one outline. */
function person(sheet: Sheet, x: number, ground: number, h: number, fill: string) {
  const at = (u: number, v: number): At => [x + u * h, ground - v * h]
  const half: [number, number][] = [
    [0.03, 0.84],
    [0.115, 0.81],
    [0.155, 0.62],
    [0.17, 0.44],
    [0.13, 0.44],
    [0.105, 0.62],
    [0.095, 0.7],
    [0.09, 0.5],
    [0.095, 0.25],
    [0.08, 0.02],
    [0.12, 0],
    [0.02, 0],
    [0.025, 0.25],
    [0.008, 0.46],
  ]
  const outline = [...half.map(([u, v]) => at(u, v)), ...half.toReversed().map(([u, v]) => at(-u, v))]
  sheet.shape(outline, fill)
  sheet.dot(x, ground - 0.92 * h, h * 0.075, fill)
}

function draw(sheet: Sheet, frame: FlatFrame<unknown>) {
  const { values, room, on, ease, run, view } = frame
  const { width: W, height: H, small } = room
  const big = small ? 16 : 19
  const wide = Math.min(W - (small ? 44 : 110), 660)
  const left = (W - wide) / 2
  const right = left + wide

  const guess = on("guess")
  const ruler = on("ruler", "kinds")
  sheet.layer(Math.max(guess, ruler), () => {
    const set = view === "kinds" ? values.kind : 0
    const { things, unit, from, to } = THINGS[set]
    const show = run("swap", 0.5, `${set}`)
    const bend = ease("bend", view === "ruler" ? values.bend / 100 : 1, 12)
    const y = H * (small ? 0.62 : 0.6)
    const straight = (power: number) => left + 10 ** (power - 9) * wide * 0.92
    const even = (power: number) => lerp(left, right, (power - from) / (to - from))
    // On the way from one ruler to the other, big things stay while small ones find room.
    const place = (power: number) => {
      if (bend >= 1) return even(power)
      if (power > 9) return lerp(right + 40, even(power), bend)
      return lerp(straight(power), even(power), bend)
    }
    sheet.line(
      [
        [left - 12, y],
        [right + 12, y],
      ],
      color.ink,
      1.3,
    )
    sheet.layer(Math.min(show, 1 - guess), () => {
      for (let power = from + 1; power < to; power += 1) {
        const x = place(power)
        const step = to - from > 50 ? 10 : to - from > 30 ? 5 : 3
        const named = (power === 0 || power % step === 0) && (bend > 0.55 || power === 9)
        sheet.line(
          [
            [x, y],
            [x, y + (named ? 11 : 5)],
          ],
          color.quiet,
          1,
        )
        if (named) sheet.write(`10${raised(power)}`, x, y + 28, { size: small ? 13 : 16 })
      }
      sheet.write(unit, right + 12, y + 56, { size: big, italic: true, align: "right" })
      if (bend < 0.45) sheet.write("0", left, y + 28, { size: 16 })
    })
    for (const [i, [name, power, here]] of things.entries()) {
      const only = guess > 0.5 && ![0, 2, 5].includes(i)
      sheet.layer(only ? 0 : show, () => {
        // Without a ruler, you stand in the middle: that is the question.
        const x = lerp(place(power), lerp(left, right, [0.04, 0.2, 0.5, 0.7, 0.8, 0.96][i]), guess)
        // On the ordinary ruler the four smallest are in one place, and share one label.
        const squeezed = view === "ruler" && i < 4 ? clamp(bend * 6 - 0.5) : 1
        const free = view === "ruler" ? clamp(bend * 4 - 0.5) : 1
        const high = [58, 104, 150, 196, lerp(58, 104, free), 58][i]
        const tall = guess > 0.5 ? 60 : high * (small ? 0.72 : 1)
        const fill = here ? color.red : color.ink
        sheet.dot(x, y, here ? 7 : 5, fill)
        sheet.layer(squeezed, () => {
          sheet.line(
            [
              [x, y],
              [x, y - tall + 12],
            ],
            here ? color.red : color.edge,
            1.2,
          )
          sheet.write(name, x, y - tall, { size: big, color: fill })
        })
      })
    }
    sheet.layer((1 - guess) * (view === "ruler" ? clamp(1.5 - bend * 6) : 0), () => {
      const top = y - (small ? 76 : 100)
      sheet.line(
        [
          [left, y],
          [left, top + 12],
        ],
        color.red,
        1.2,
      )
      sheet.write("an atom, paper, you and a mountain", left, top, { size: big, color: color.red, align: "left" })
    })
    // Steps of ten, counted from you.
    sheet.layer((1 - guess) * clamp(bend * 3 - 2) * (view === "ruler" ? 1 : 0), () => {
      const down = y + (small ? 76 : 84)
      sheet.arrow([even(0), down], [even(-10), down], color.blue, 2)
      sheet.arrow([even(0), down], [even(9), down], color.plum, 2)
      sheet.write("10 steps", (even(0) + even(-10)) / 2, down + 22, { color: color.blue, size: big })
      sheet.write("9 steps", (even(0) + even(9)) / 2, down + 22, { color: color.plum, size: big })
    })
  })

  const breaths = on("breaths")
  const air = on("air")
  sheet.layer(Math.max(breaths, air), () => {
    const to = view === "air" ? 45 : 10
    const y = H * 0.68
    const at = (power: number) => lerp(left, right, power / to)
    sheet.line(
      [
        [left, y],
        [right, y],
      ],
      color.ink,
      1.3,
    )
    for (let power = 0; power <= to; power += to > 20 ? 5 : 1) {
      sheet.line(
        [
          [at(power), y],
          [at(power), y + 8],
        ],
        color.quiet,
        1,
      )
      if (!small || power % 2 === 0) sheet.write(`10${raised(power)}`, at(power), y + 26, { size: small ? 13 : 16 })
    }
    const arrows: [string, number, string, string][] =
      view === "air"
        ? [
            ["pace", 22, color.red, "molecules in one breath"],
            ["year", 22, color.blue, "breaths in all the air"],
          ]
        : [
            ["pace", Math.log10(ease("pace", values.pace, 10)), color.red, `${values.pace} breaths a minute`],
            ["year", Math.log10(MINUTES), color.blue, "525 600 minutes a year"],
            ["life", Math.log10(ease("years", values.years, 10)), color.plum, `${values.years} years`],
          ]
    let from = 0
    for (const [i, [part, size, fill, words]] of arrows.entries()) {
      const line = y - 40 - i * (small ? 46 : 60)
      sheet.part(part, () => {
        sheet.line(
          [
            [at(from), line],
            [at(from), y],
          ],
          color.edge,
          1,
          [3, 5],
        )
        sheet.arrow([at(from), line], [at(from + size), line], fill, 3)
        const middle = (at(from) + at(from + size)) / 2
        sheet.write(words, middle, line - 20, { size: big, color: fill })
      })
      from += size
    }
    const line = y - 40 - (arrows.length - 1) * (small ? 46 : 60)
    sheet.line(
      [
        [at(from), line],
        [at(from), y],
      ],
      color.ink,
      1.4,
    )
    sheet.dot(at(from), y, 7)
    sheet.write(
      view === "air" ? "all the molecules in the air" : `${science(lives(values))} breaths`,
      at(from),
      y + 60,
      { size: big + 2, color: color.ink },
    )
  })

  sheet.layer(on("giant"), () => {
    const k = ease("k", values.k, 8)
    const ground = H * (small ? 0.56 : 0.6)
    const tall = Math.min(H * 0.46, W * 0.52)
    const one = tall / Math.max(k, 1)
    sheet.line(
      [
        [left, ground],
        [right, ground],
      ],
      color.ink,
      1.2,
    )
    person(sheet, W * 0.3, ground, one, color.ink)
    person(sheet, W * 0.62, ground, tall, color.red)
    if (one > 34) sheet.write("you", W * 0.3, ground - one - 18, { size: big, color: color.ink })
    sheet.write(`${fixed(values.k, values.k % 1 ? 1 : 0)} times as tall`, W * 0.62, ground - tall - 20, {
      size: big,
      color: color.red,
    })
    // Each bar is a number of steps of ten, so that all three can be seen at once.
    const name = small ? 108 : 150
    const room = wide - name - 60
    const rows: [string, number, string][] = [
      ["weight", 3, color.blue],
      ["bone area", 2, color.plum],
      ["load on bone", 1, color.red],
    ]
    for (const [i, [words, power, fill]] of rows.entries()) {
      const y = ground + (small ? 34 : 50) + i * (small ? 30 : 40)
      sheet.write(words, left + name - 12, y, { size: big, align: "right" })
      const long = (Math.log10(k ** power) / 3.3) * room
      sheet.box(left + name, y - 8, Math.max(2, long), 16, fill)
      sheet.write(`× ${count(values.k ** power)}`, left + name + Math.max(2, long) + 12, y, {
        size: big,
        color: fill,
        align: "left",
      })
    }
    const y = ground + (small ? 34 : 50) + 3 * (small ? 30 : 40) - 12
    for (const [i, value] of TEN.entries()) {
      const x = left + name + (i / 3.3) * room
      sheet.line(
        [
          [x, ground + (small ? 18 : 30)],
          [x, y],
        ],
        color.edge,
        0.8,
        [2, 5],
      )
      sheet.write(`× ${count(value)}`, x, y + 14, { size: small ? 12 : 14 })
    }
  })
}

export const scales: FlatScene = {
  flat: true,
  values: { guess: 0, bend: 0, kind: 0, pace: 15, years: 75, k: 2 },
  views: { guess: {}, ruler: {}, kinds: {}, breaths: {}, giant: {}, air: {} },
  draw,
  readouts: {
    guessed: ({ guess }) => `You guessed ${["an atom", "the Sun", "about the same"][guess]}.`,
    bend: ({ bend }) => (bend === 0 ? "ordinary" : bend === 100 ? "steps of ten" : "in between"),
    range: ({ kind }) =>
      [
        "From an atom to the Sun takes 19 steps of ten.",
        "From light crossing an atom to the age of the universe takes 36 steps of ten. A heartbeat is right in the middle.",
        "From an electron to the Sun takes 60 steps of ten. You are a little closer to the Sun.",
      ][kind],
    breaths: (values) => science(lives(values)),
    power: (values) => `10${raised(Math.round(Math.log10(lives(values))))}`,
    weight: ({ k }) => count(k ** 3),
    bone: ({ k }) => count(k ** 2),
    load: ({ k }) => count(k),
  },
}
