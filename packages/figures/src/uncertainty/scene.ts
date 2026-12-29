import { type At, color, lerp, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"

/** Seconds that the ball really takes. */
const TRUE = 1.24
const [FROM, TO] = [0.9, 1.7]

/** Forty made-up people. Their differences follow a bell curve, average to nothing, and have a spread of one. */
const PEOPLE = (() => {
  let seed = 11
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const raw = Array.from({ length: 40 }, () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()))
  const mean = raw.reduce((sum, x) => sum + x, 0) / raw.length
  const spread = Math.sqrt(raw.reduce((sum, x) => sum + (x - mean) ** 2, 0) / raw.length)
  return raw.map((x) => (x - mean) / spread)
})()

function draw(sheet: Sheet, { values, room, ease }: FlatFrame<unknown>) {
  const { width: W, height: H, small } = room
  const wide = Math.min(W - (small ? 40 : 80), 780)
  const left = (W - wide) / 2
  const right = left + wide
  const base = H * (small ? 0.72 : 0.74)
  const top = H * 0.14
  const at = (t: number) => lerp(left, right, (t - FROM) / (TO - FROM))
  const line = (from: At, to: At, stroke: string, width: number) => sheet.line([from, to], stroke, width)

  line([left - 10, base], [right + 10, base], color.ink, 1.1)
  for (let tenth = FROM * 10; tenth <= TO * 10; tenth += 1) {
    const x = at(tenth / 10)
    line([x, base], [x, base + 6], color.quiet, 1)
    if (!small || tenth % 2 === 0) sheet.write((tenth / 10).toFixed(1), x, base + 20)
  }
  sheet.write("time, s", right + 10, base + (small ? 46 : 48), { align: "right", italic: true })

  const [shake, late, truth] = [
    ease("shake", values.shake, 10),
    ease("late", values.late, 10),
    ease("truth", values.truth, 8),
  ]
  sheet.layer(truth, () => {
    line([at(TRUE), base], [at(TRUE), top], color.red, 2.6)
    sheet.write("the true time", at(TRUE), top - 16, { color: color.red })
  })
  const cell = small ? 8.5 : 13
  const heaps: Record<number, number> = {}
  for (const person of PEOPLE) {
    const slot = Math.round(at(TRUE + late + person * shake) / cell)
    heaps[slot] = (heaps[slot] ?? 0) + 1
    if (slot * cell > left - 12 && slot * cell < right + 12)
      sheet.dot(slot * cell, base - 4 - (heaps[slot] - 0.5) * cell, cell * 0.42, color.ink)
  }
  const mean = at(TRUE + late)
  sheet.shape(
    [
      [mean, base + 32],
      [mean - 8, base + 46],
      [mean + 8, base + 46],
    ],
    color.ink,
  )
  sheet.write("their mean", mean, base + 60, { color: color.ink })
}

export const uncertainty: FlatScene = {
  flat: true,
  values: { shake: 0.05, late: 0.12, truth: 0 },
  views: { spread: {} },
  draw,
  readouts: {
    off: ({ late, shake, truth }) => {
      const tight = shake <= 0.04
      const near = late <= 0.03
      if (!truth)
        return `The times are ${tight ? "close together, so they are precise" : "spread out, so they aren't very precise"}. Are they accurate? You can't tell from the dots.`
      if (near)
        return tight
          ? "Precise and accurate. The dots agree with each other and with the truth."
          : "The dots disagree with each other, but their mean is close to the truth."
      return tight
        ? "Precise, but not accurate. Everyone agrees, and everyone is wrong."
        : "Neither precise nor accurate. Taking the mean cures the spread, but not the shift."
    },
  },
}
