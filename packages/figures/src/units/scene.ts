// One red line that becomes whatever is being measured: a line, a metre, a side of a square, an arc on a wheel.
import { along, between, morph } from "../kit/morph.ts"
import { type At, clamp, color, fixed, lerp, raised, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"

const LONG = 12
const LIGHT = 0.299792458
const ANGLES = Array.from({ length: 73 }, (_, i) => (i / 72) * Math.PI * 2)
const NAMES: Record<number, string> = { [-9]: "nm", [-6]: "µm", [-3]: "mm", 0: "m", 3: "km", 6: "Mm", 9: "Gm" }

/** Digits in groups of three, on both sides of the point. */
const grouped = (whole: string, rest: string) =>
  whole.replace(/\B(?=(\d{3})+$)/g, " ") + (rest ? `.${rest.replace(/(\d{3})(?=\d)/g, "$1 ")}` : "")
/** 4.5 × 10ⁿ, written out. */
const written = (power: number) => {
  if (power >= 1) return grouped(`45${"0".repeat(power - 1)}`, "")
  return power === 0 ? "4.5" : grouped("0", `${"0".repeat(-power - 1)}45`)
}
const prefixed = (power: number) => {
  const step = clamp(Math.floor(power / 3) * 3, -9, 9)
  return `${["4.5", "45", "450"][power - step]} ${NAMES[step]}`
}

function thumb(sheet: Sheet, x: number, y: number, long: number, up: number, fill: string) {
  const high = long * 0.62
  const round = high / 2
  const middle = y + up * (round + 8)
  const tip = (i: number): At => {
    const turn = -Math.PI / 2 + (i / 14) * Math.PI
    return [x + long - round + Math.cos(turn) * round, middle + Math.sin(turn) * round]
  }
  const side: At[] = [
    [x + 1, middle - round * 0.86],
    ...Array.from({ length: 15 }, (_, i) => tip(i)),
    [x + 1, middle + round * 0.86],
  ]
  sheet.shape(side, fill, color.ink, 1.3)
  const nail = ANGLES.filter((_, i) => i % 4 === 0).map(
    (turn): At => [x + long - round * 0.95 + Math.cos(turn) * round * 0.58, middle + Math.sin(turn) * round * 0.5],
  )
  sheet.shape(nail, color.ground, color.edge, 1)
}

function draw(sheet: Sheet, { values, room, on, ease, run, view }: FlatFrame<unknown>) {
  const { width: W, height: H, small } = room
  const wide = Math.min(W - (small ? 48 : 120), 640)
  const left = (W - wide) / 2
  const mid = H * 0.5
  const big = small ? 17 : 20
  const thumbs = on("thumbs")
  const unit = on("unit")
  const light = on("light")
  const mars = on("mars")
  const square = on("square")
  const wheel = on("wheel")
  const powers = on("powers")

  // Where the red line lies in each view.
  const metre = wide / 1.2
  const side = Math.min(wide * (small ? 0.86 : 0.8), H * 0.62)
  const box: At = [W / 2 - side / 2, mid + side / 2]
  const ground = H * (small ? 0.84 : 0.8)
  const perKm = (H * 0.42) / 226
  const pass =
    (height: number) =>
    (k: number): At => {
      const x = (k - 0.5) * 2
      return [lerp(-20, W + 20, k), ground - height * perKm + x * x * H * 0.06]
    }
  const hub: At = [W / 2, mid]
  const outer = Math.min(wide * 0.42, H * 0.34)
  const turn = ease("turn", values.turn, 14)
  const arc = (radius: number) =>
    along((k) => [hub[0] + Math.cos(k * turn) * radius, hub[1] - Math.sin(k * turn) * radius])
  const ladder = mid + (small ? 40 : 60)

  const flat = between([left, mid], [left + wide, mid])
  const red = morph(
    [thumbs + unit, flat],
    [light, between([left, mid], [left + metre, mid])],
    [mars, along(pass(57))],
    [square, between(box, [box[0] + side, box[1]])],
    [wheel, arc(outer)],
    [powers, between([left, ladder], [left + wide, ladder])],
  )

  sheet.layer(thumbs, () => {
    const laid = run("lay", 2.2, view) * 11
    for (const [name, count, up, words] of [
      ["yours", 5, -1, "yours: 5 thumbs"],
      ["theirs", 6, 1, "your friend's: 6 thumbs"],
    ] as const)
      sheet.part(name, () => {
        const long = wide / count
        for (let i = 0; i < count; i += 1)
          sheet.layer(clamp(laid - i - (up > 0 ? 5 : 0)), () =>
            thumb(sheet, left + i * long, mid, long, up, up < 0 ? color.wash : color.ground),
          )
        sheet.write(words, W / 2, mid + up * (long * 0.62 + 44), { color: color.ink, size: big })
      })
  })

  sheet.layer(unit, () => {
    const size = ease("size", values.size, 12)
    const long = (wide * size) / LONG
    const high = clamp(long * 0.5, 22, 64)
    for (let i = 0; i * size < LONG - 1e-6; i += 1) {
      const from = left + i * long
      const past = from + long > left + wide + 1
      sheet.layer(past ? 0.45 : 1, () =>
        sheet.box(from, mid + 10, long, high, i % 2 ? color.ground : color.wash, color.ink),
      )
      if (long > 40 && !past)
        sheet.write(String(i + 1), from + long / 2, mid + 10 + high / 2, { plain: true, color: color.ink })
    }
    sheet.write(`${fixed(LONG / values.size, LONG % values.size ? 1 : 0)} of these`, W / 2, mid + high + 46, {
      size: big,
      color: color.ink,
    })
    sheet.write("the line", W / 2, mid - 26, { color: color.red, italic: true, size: big })
  })

  sheet.layer(light, () => {
    const x = left + LIGHT * values.time * metre
    for (const [k, words] of [
      [0, "0"],
      [1, "1 m"],
    ] as const) {
      const at = left + k * metre
      sheet.line([
        [at, mid - 12],
        [at, mid + 12],
      ])
      sheet.write(words, at, mid + 32, { size: big, color: color.ink })
    }
    sheet.line(
      [
        [Math.max(left, x - 90), mid - 34],
        [x, mid - 34],
      ],
      color.blue,
      3,
    )
    sheet.dot(x, mid - 34, 7, color.blue)
    sheet.write(`${values.time.toFixed(2)} billionths of a second`, x, mid - 66, { size: big, color: color.blue })
  })

  sheet.layer(mars, () => {
    const surface = along((k) => [lerp(-20, W + 20, k), ground + (k - 0.5) ** 2 * 4 * H * 0.1])
    sheet.shape([...surface, [W + 20, H + 20], [-20, H + 20]], color.wash, color.ink)
    sheet.write("Mars", W * 0.5, ground + (H - ground) * 0.6, { size: big, italic: true, plain: true })
    sheet.line(along(pass(226)), color.ink, 1.6, [5, 6])
    for (const [height, words, at, fill] of [
      [226, "planned: 226 km", 0.5, color.ink],
      [57, "what happened: about 57 km", 0.5, color.red],
    ] as const) {
      const y = ground - height * perKm
      sheet.write(words, W * at, y - 24, { size: big, color: fill })
    }
  })

  sheet.layer(square, () => {
    const n = values.cuts
    const [x, y] = [box[0], box[1] - side]
    sheet.box(x, y, side / n, side / n, color.red)
    for (let i = 1; i < n; i += 1) {
      const at = (side * i) / n
      const look = n > 30 ? 0.4 : 0.9
      sheet.line(
        [
          [x + at, y],
          [x + at, y + side],
        ],
        color.quiet,
        look,
      )
      sheet.line(
        [
          [x, y + at],
          [x + side, y + at],
        ],
        color.quiet,
        look,
      )
    }
    sheet.box(x, y, side, side, undefined, color.ink, 1.4)
    sheet.write("1 m", W / 2, box[1] + 26, { size: big, color: color.red })
    sheet.write(`${n} × ${n} = ${grouped(String(n * n), "")}`, W / 2, y - 28, { size: big + 2, color: color.ink })
  })

  sheet.layer(wheel, () => {
    for (const radius of [outer, outer / 2]) {
      const circle = ANGLES.map((angle): At => [hub[0] + Math.cos(angle) * radius, hub[1] + Math.sin(angle) * radius])
      sheet.line(circle, color.edge, 1.4)
    }
    const spoke = (angle: number): At => [hub[0] + Math.cos(angle) * outer, hub[1] - Math.sin(angle) * outer]
    sheet.line([hub, spoke(0)], color.ink, 1.3)
    sheet.line([hub, spoke(turn)], color.ink, 1.3)
    sheet.line(arc(outer / 2), color.blue, 4)
    sheet.dot(...hub, 4)
    const beside = (radius: number, words: string, fill: string) => {
      const angle = turn / 2
      const across = Math.cos(angle)
      const off = radius + 12 + Math.abs(across) * (small ? 26 : 36)
      sheet.write(words, hub[0] + across * off, hub[1] - Math.sin(angle) * (off + 6), { color: fill, size: big })
    }
    beside(outer, `${fixed(20 * values.turn)} cm`, color.red)
    beside(outer / 2, `${fixed(10 * values.turn)} cm`, color.blue)
    sheet.write("radius 10 cm, and 20 cm", W / 2, hub[1] + outer + 34, { size: big, italic: true })
  })

  sheet.line(red, color.red, 3 + square)

  sheet.layer(powers, () => {
    const across = (power: number) => left + ((power + 9.6) / 19.2) * wide
    for (let power = -9; power <= 9; power += 1) {
      const x = across(power)
      const named = NAMES[power]
      sheet.line(
        [
          [x, ladder],
          [x, ladder + (named ? 12 : 6)],
        ],
        color.ink,
        1,
      )
      if (named) {
        sheet.write(named, x, ladder + 28, { color: color.ink, size: small ? 14 : 18 })
        sheet.write(`10${raised(power)}`, x, ladder + 52, { size: small ? 12 : 15 })
      }
    }
    sheet.dot(across(ease("power", values.power, 10)), ladder, 8, color.red)
    sheet.write(`${written(values.power)} m`, W / 2, mid - (small ? 74 : 90), {
      size: small ? 24 : 38,
      color: color.ink,
    })
    sheet.write(prefixed(values.power), W / 2, mid - (small ? 28 : 28), { size: small ? 20 : 26, color: color.red })
  })
}

export const units: FlatScene = {
  flat: true,
  values: { size: 2, time: 2, cuts: 10, turn: 1, power: -4 },
  views: { thumbs: {}, unit: {}, light: {}, mars: {}, square: {}, wheel: {}, powers: {} },
  draw,
  readouts: {
    number: ({ size }) => fixed(LONG / size, LONG % size ? 1 : 0),
    unit: ({ size }) => fixed(size, 0),
    time: ({ time }) => `${time.toFixed(2)} ns`,
    gone: ({ time }) => `${(LIGHT * time).toFixed(2)} m`,
    tiles: ({ cuts }) => grouped(String(cuts * cuts), ""),
    tile: ({ cuts }) => `${fixed(100 / cuts, 100 % cuts ? 1 : 0)} cm`,
    turn: ({ turn }) => `${fixed(turn)}, or ${Math.round((turn * 180) / Math.PI)}°`,
    small: ({ turn }) => fixed(10 * turn),
    big: ({ turn }) => fixed(20 * turn),
    angle: ({ turn }) => fixed(turn),
    power: ({ power }) => fixed(power, 0),
    full: ({ power }) => `${written(power)} m`,
    science: ({ power }) => `4.5 × 10${raised(power)} m`,
    prefix: ({ power }) => prefixed(power),
  },
  tasks: {
    far: ({ values }) => ({ done: values.power === 5, says: `Now it reads ${prefixed(values.power)}` }),
  },
}
