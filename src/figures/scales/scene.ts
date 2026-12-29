import { clamp, color, lerp, raised, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"

/** Each with its size across, as the nearest power of ten in metres. */
const THINGS: [name: string, power: number][] = [
  ["an atom", -10],
  ["paper, edge on", -4],
  ["you", 0],
  ["a high mountain", 4],
  ["the Earth", 7],
  ["the Sun", 9],
]
const [FROM, TO] = [-11, 10]

function draw(sheet: Sheet, { values, room, ease }: FlatFrame<unknown>) {
  const { width: W, height: H, small } = room
  const size = small ? 14 : 17
  const wide = Math.min(W - (small ? 44 : 100), 860)
  const left = (W - wide) / 2
  const right = left + wide
  const y = H * 0.6
  const bend = ease("bend", values.bend / 100, 12)

  const straight = (power: number) => left + 10 ** (power - 9) * wide * 0.92
  const even = (power: number) => lerp(left, right, (power - FROM) / (TO - FROM))
  // On the way from one ruler to the other, big things stay while small ones find room.
  const place = (power: number) => {
    if (bend >= 1) return even(power)
    return power > 9 ? lerp(right + 40, even(power), bend) : lerp(straight(power), even(power), bend)
  }
  sheet.line(
    [
      [left - 12, y],
      [right + 12, y],
    ],
    color.ink,
    1.3,
  )
  for (let power = FROM + 1; power < TO; power += 1) {
    const x = place(power)
    const named = power % 3 === 0 && (bend > 0.55 || power === 9)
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
  if (bend < 0.45) sheet.write("0", left, y + 28, { size: 16 })
  sheet.write("size across, m", right + 12, y + 56, { italic: true, align: "right" })

  for (const [i, [name, power]] of THINGS.entries()) {
    const x = place(power)
    const fill = power === 0 ? color.red : color.ink
    // On the ordinary ruler the four smallest are in one place, and share one label.
    const room = clamp(bend * 4 - 0.5)
    const tall = [52, 92, 132, 172, lerp(52, 92, room), 52][i] * (small ? 0.8 : 1)
    sheet.dot(x, y, power === 0 ? 7 : 5, fill)
    sheet.layer(i < 4 ? clamp(bend * 6 - 0.5) : 1, () => {
      sheet.line(
        [
          [x, y],
          [x, y - tall + 12],
        ],
        power === 0 ? color.red : color.edge,
        1.2,
      )
      sheet.write(name, x, y - tall, { size, color: fill })
    })
  }
  sheet.layer(clamp(1.5 - bend * 6), () => {
    const top = y - (small ? 76 : 92)
    sheet.line(
      [
        [left, y],
        [left, top + 12],
      ],
      color.red,
      1.2,
    )
    sheet.write("an atom, paper, you and a mountain", left, top, { size, color: color.red, align: "left" })
  })
  // Steps of ten, counted from you.
  sheet.layer(clamp(bend * 3 - 2), () => {
    const down = y + (small ? 84 : 96)
    sheet.arrow([even(0), down], [even(-10), down], color.ink, 1.6)
    sheet.arrow([even(0), down], [even(9), down], color.ink, 1.6)
    sheet.write("10 steps", (even(0) + even(-10)) / 2, down + 20, { size })
    sheet.write("9 steps", (even(0) + even(9)) / 2, down + 20, { size })
  })
}

export const scales: FlatScene = {
  flat: true,
  values: { bend: 0 },
  views: { ruler: {} },
  draw,
  readouts: {
    bend: ({ bend }) => (bend === 0 ? "ordinary" : bend === 100 ? "steps of ten" : "in between"),
  },
}
