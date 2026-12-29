import { along, between, morph } from "../kit/morph.ts"
import { type At, clamp, color, fixed, lerp, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene, State } from "../kit/types.ts"

type Memory = {
  /** When the ball was let go, and when the reader pressed at the first post. */
  rolling?: number
  first?: number
  missed?: boolean
  times: number[]
  own: boolean
}

/** Seconds between the posts, and before the first one. */
const TRUE = 1.24
const LEAD = 0.9
const DISTANCE = 1.5
const DOUBT = [0.3, 0.03, 0.003]
const STEP = [1, 0.1, 0.01]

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

const shown = (time: number, clock: number) => (Math.round(time / STEP[clock]) * STEP[clock]).toFixed(clock)
const percent = (share: number) => `${fixed(share * 100, share < 0.0995 ? 1 : 0)}%`

function press({ memory }: State<Memory>, now: number) {
  if (memory.rolling === undefined) {
    memory.rolling = now
    memory.first = undefined
    memory.missed = false
  } else if (memory.first === undefined) memory.first = now
  else {
    if (!memory.own) memory.times = []
    memory.own = true
    memory.times = [...memory.times, now - memory.first].slice(-8)
    memory.rolling = undefined
  }
}

function draw(sheet: Sheet, frame: FlatFrame<Memory>) {
  const { values, memory, room, on, ease, now, view, busy, tell } = frame
  const { width: W, height: H, small } = room
  const big = small ? 17 : 20
  const wide = Math.min(W - (small ? 56 : 130), 620)
  const left = (W - wide) / 2
  const right = left + wide
  const time = on("time")
  const clock = on("clock")
  const spread = on("spread")
  const size = on("size")
  const digits = on("digits")
  const combine = on("combine")

  // The red line: a distance on the track, a length, a range, a slope.
  const track = H * 0.3
  const posts = [left + wide * 0.22, left + wide * 0.86]
  const speed = (posts[1] - posts[0]) / TRUE
  const low = H * 0.66
  const [from, to] = [0.9, 1.6]
  const at = (t: number) => lerp(left, right, (t - from) / (to - from))
  const long = ease("long", values.long, 10)
  const scale = Math.min(wide * 0.94, H * 2)
  const bar = Math.max(14, (scale * long) / 100)
  const doubt = ease("doubt", Math.log10(DOUBT[values.doubt]), 7)
  const range = 10 ** doubt
  const narrow = (t: number) => lerp(left, right, clamp((t - 0.9) / 0.7))
  const axes = { x: small ? 54 : 100, right: right + (small ? 14 : 30), top: H * 0.17, base: H * 0.8 }
  const across = (t: number) => lerp(axes.x, axes.right, t / 1.8)
  const up = (d: number) => lerp(axes.base, axes.top, d / 2.1)
  const red = morph(
    [time + clock, between([posts[0], track], [posts[1], track])],
    [spread, between([at(TRUE), low], [at(TRUE), H * 0.2])],
    [size, between([left, H * 0.46], [left + bar, H * 0.46])],
    [digits, between([narrow(1.2437 - range), H * 0.64], [narrow(1.2437 + range), H * 0.64])],
    [combine, along((k) => [across(k * TRUE), up(k * DISTANCE)])],
  )

  const scaleLine = (y: number, first: number, last: number, place: (t: number) => number) => {
    sheet.line(
      [
        [left - 10, y],
        [right + 10, y],
      ],
      color.ink,
      1.1,
    )
    for (let t = first; t <= last + 1e-6; t += 0.1) {
      sheet.line(
        [
          [place(t), y],
          [place(t), y + 6],
        ],
        color.quiet,
        1,
      )
      if (!small || Math.round(t * 10) % 2 === 0) sheet.write(t.toFixed(1), place(t), y + 20, { size: small ? 13 : 15 })
    }
    sheet.write("time, s", right + 10, y + 46, { align: "right", italic: true })
  }

  sheet.layer(Math.max(time, clock * 0.35), () => {
    sheet.line(
      [
        [left - 30, track + 16],
        [right + 30, track + 16],
      ],
      color.ink,
      1.2,
    )
    for (const x of posts)
      sheet.line(
        [
          [x, track - 46],
          [x, track + 16],
        ],
        color.ink,
        2,
      )
    sheet.write("first post", posts[0], track + 42, { size: small ? 14 : 16, italic: true })
    sheet.write("second post", posts[1], track + 42, { size: small ? 14 : 16, italic: true })
    let gone = 0
    if (memory.rolling !== undefined && view === "time") {
      gone = now - memory.rolling
      if (gone > LEAD + TRUE + 1.6) {
        memory.rolling = undefined
        memory.missed = true
        gone = 0
        tell()
      }
      busy()
    }
    // A push brings it up to speed, and it reaches the first post at that speed.
    const begin = posts[0] - (speed * LEAD) / 2
    const x = gone < LEAD ? begin + (speed * gone * gone) / LEAD / 2 : posts[0] + (gone - LEAD) * speed
    sheet.dot(x, track + 5, 11)
  })

  sheet.layer(Math.max(time, clock), () => {
    const wideAt = (t: number) => lerp(left, right, t / 2)
    sheet.line(
      [
        [left - 10, low],
        [right + 10, low],
      ],
      color.ink,
      1.1,
    )
    for (const t of [0, 0.5, 1, 1.5, 2]) {
      sheet.line(
        [
          [wideAt(t), low],
          [wideAt(t), low + 6],
        ],
        color.quiet,
        1,
      )
      sheet.write(t.toFixed(1), wideAt(t), low + 20, { size: small ? 13 : 15 })
    }
    sheet.write("time, s", right + 10, low + 46, { align: "right", italic: true })
    const step = view === "clock" ? STEP[values.clock] : 0.01
    const block = ease("block", step, 8)
    for (const [i, t] of memory.times.entries()) {
      const place = ease(
        `t${i} ${memory.times.length} ${memory.own}`,
        view === "clock" ? Math.round(t / step) * step : t,
        8,
      )
      const y = low - 16 - i * (small ? 11 : 15)
      const [a, b] = [wideAt(Math.max(0, place - block / 2)), wideAt(Math.min(2, place + block / 2))]
      sheet.layer(0.32, () => sheet.box(a, y - 5, Math.max(3, b - a), 10, color.blue))
      sheet.dot(wideAt(place), y, 4, color.blue)
    }
    if (!memory.own && view === "time") sheet.write("not yours yet", wideAt(1.75), low - 22, { size: 14, italic: true })
  })

  sheet.layer(spread, () => {
    scaleLine(low, 0.9, 1.6, at)
    const cell = small ? 8.5 : 13
    const heaps: Record<number, number> = {}
    const shake = ease("shake", values.shake, 10)
    const late = ease("late", values.late, 10)
    for (const person of PEOPLE) {
      const x = at(TRUE + late + person * shake)
      const slot = Math.round(x / cell)
      heaps[slot] = (heaps[slot] ?? 0) + 1
      if (x > left - 12 && x < right + 12)
        sheet.dot(slot * cell, low - 4 - (heaps[slot] - 0.5) * cell, cell * 0.42, color.blue)
    }
    const mean = at(TRUE + late)
    sheet.shape(
      [
        [mean, low + 32],
        [mean - 8, low + 46],
        [mean + 8, low + 46],
      ],
      color.blue,
    )
    sheet.write("their mean", mean, low + 62, { size: small ? 14 : 16, color: color.blue })
  })

  sheet.layer(size, () => {
    const y = H * 0.46
    const mm = scale / 1000
    sheet.box(left, y - 22, bar, 44, color.wash)
    sheet.box(left + bar - mm, y - 30, Math.max(1.5, mm * 2), 60, color.blue)
    sheet.write(`${long.toFixed(0)} cm`, left + bar / 2, y - 50, { size: big, color: color.red })
    sheet.write("± 1 mm", left + bar, y + 52, { size: big, color: color.blue })
    // The end, seen through a glass that shows the whole thing at one size.
    const share = 0.1 / values.long
    const strip = H * 0.72
    sheet.line(
      [
        [left, strip],
        [right, strip],
      ],
      color.edge,
      8,
    )
    sheet.line(
      [
        [right - Math.max(2, wide * share), strip],
        [right, strip],
      ],
      color.blue,
      8,
    )
    sheet.write(`the 1 mm is ${percent(share)} of the whole`, W / 2, strip + 32, { size: big, color: color.ink })
  })

  sheet.layer(digits, () => {
    const y = H * 0.38
    const type = small ? 46 : 78
    const gap = type * 0.56
    const signs = [..."1.2437"]
    let x = W / 2 - gap * 2.6
    for (const [i, sign] of signs.entries()) {
      // The place of each digit, against the size of the uncertainty.
      const place = i === 0 ? 0 : -(i - 1)
      const clear = clamp((place - doubt + 1.02) / 0.35)
      sheet.layer(sign === "." ? 1 : 0.13 + 0.87 * clear, () =>
        sheet.write(sign, x, y, { size: type, color: color.ink, plain: true }),
      )
      x += sign === "." ? gap * 0.7 : i === 0 ? gap * 0.7 : gap
    }
    sheet.write("s", x + gap * 0.3, y, { size: type * 0.7, plain: true })
    const line = H * 0.64
    scaleLine(line + 14, 0.9, 1.6, narrow)
    sheet.dot(narrow(1.2437), line, 5)
    sheet.write("the true value is probably in here", W / 2, line - 28, {
      size: small ? 15 : 18,
      color: color.red,
      italic: true,
    })
  })

  sheet.layer(combine, () => {
    const [dd, dt] = [ease("dd", values.far, 12), ease("dt", values.slow, 12)]
    sheet.axes(axes, "time, s", "distance, m")
    for (const t of [0.5, 1, 1.5]) sheet.tick(t.toFixed(1), across(t), axes)
    for (const d of [0.5, 1, 1.5, 2]) sheet.tick(d.toFixed(1), up(d), axes, "beside")
    const corner = (d: number, t: number): At => [across(t), up(d)]
    const steep = corner(DISTANCE + dd, TRUE - dt)
    const gentle = corner(DISTANCE - dd, TRUE + dt)
    sheet.shape([corner(0, 0), steep, gentle], color.wash)
    sheet.line([corner(0, 0), steep], color.quiet, 1.4, [5, 5])
    sheet.line([corner(0, 0), gentle], color.quiet, 1.4, [5, 5])
    const [x, y] = corner(DISTANCE + dd, TRUE - dt)
    sheet.box(x, y, across(TRUE + dt) - x, up(DISTANCE - dd) - y, undefined, color.blue, 1.8)
    sheet.dot(...corner(DISTANCE, TRUE), 5, color.red)
    sheet.write("steepest", steep[0] - 8, steep[1] - 14, { size: small ? 14 : 16, italic: true, align: "right" })
    sheet.write("flattest", gentle[0], gentle[1] + 20, { size: small ? 14 : 16, italic: true, align: "left" })
  })

  const hide = 1 - spread * (1 - ease("truth", values.truth, 8))
  sheet.layer(hide * (combine > 0.5 ? 0.9 : 1), () => sheet.line(red, color.red, digits > 0.5 ? 6 : 3))
  sheet.layer(spread * ease("truth", values.truth, 8), () =>
    sheet.write("the true time", at(TRUE), H * 0.2 - 18, { size: big, color: color.red }),
  )
}

const shares = ({ far, slow }: { [name: string]: number }) => [far / DISTANCE, slow / TRUE]

export const uncertainty: FlatScene<Memory> = {
  flat: true,
  values: { clock: 0, shake: 0.05, late: 0.12, truth: 0, long: 20, doubt: 1, far: 0.05, slow: 0.1 },
  views: { time: {}, clock: {}, spread: {}, size: {}, digits: {}, combine: {} },
  memory: () => ({ times: [1.17, 1.31, 1.22], own: false }),
  draw,
  readouts: {
    tap: (_, { rolling, first, missed, own }) =>
      rolling === undefined
        ? missed
          ? "It rolled away. Try again"
          : own
            ? "Roll it again"
            : "Roll the ball"
        : first === undefined
          ? "Press at the first post"
          : "Press at the second post",
    times: (_, { times, own }) =>
      `${own ? "You measured" : "Somebody else measured"} ${times.map((t) => t.toFixed(2)).join(" s, ")} s.`,
    read: ({ clock }, { times }) => {
      const read = times.map((t) => shown(t, clock))
      const all = `This clock shows ${read.join(" s, ")} s.`
      if (times.length < 2) return all
      return `${all} ${new Set(read).size === 1 ? "They all agree." : "They don't agree."}`
    },
    mean: ({ late }) => `${(TRUE + late).toFixed(2)} s`,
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
    share: ({ long }) => percent(0.1 / long),
    whole: ({ long }) => long.toFixed(1),
    rounded: ({ doubt }) => ["1.2 s ± 0.3 s", "1.24 s ± 0.03 s", "1.244 s ± 0.003 s"][doubt],
    dshare: (values) => fixed(shares(values)[0] * 100),
    tshare: (values) => fixed(shares(values)[1] * 100),
    vshare: (values) => {
      const [d, t] = shares(values).map((share) => Number((share * 100).toFixed(1)))
      return fixed(d + t)
    },
    speed: (values) => {
      const v = DISTANCE / TRUE
      const [d, t] = shares(values)
      const off = v * (d + t)
      // The rule from the section before: one digit of doubt, or two if it starts with a 1.
      const places = off < 0.195 ? 2 : 1
      return `${v.toFixed(places)} m/s ± ${off.toFixed(places)} m/s`
    },
    range: ({ far, slow }) =>
      `from ${((DISTANCE - far) / (TRUE + slow)).toFixed(2)} m/s to ${((DISTANCE + far) / (TRUE - slow)).toFixed(2)} m/s`,
  },
  tasks: {
    fooled: ({ values }) => ({
      done: values.shake <= 0.02 && values.late >= 0.15,
      says: `Spread ${values.shake.toFixed(2)} s, everyone late by ${values.late.toFixed(2)} s`,
    }),
  },
  press: { tap: press },
  hand: {
    down: ({ time }, state) => {
      // The button lets the ball go. After that a touch on the drawing counts as well.
      if (state.view !== "time" || state.memory.rolling === undefined) return false
      press(state as State<Memory>, time)
      return true
    },
  },
}
