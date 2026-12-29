import { type At, clamp, color, fixed, lerp, raised, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene, Values } from "../kit/types.ts"

type Powers = [mass: number, length: number, time: number]
type Memory = { drops: number }

const THINGS: [name: string, powers: Powers, how: string][] = [
  ["Speed", [0, 1, -1], "A length divided by a time."],
  ["Acceleration", [0, 1, -2], "A speed divided by a time, so time divides twice."],
  ["Force", [1, 1, -2], "A mass times an acceleration."],
  ["Energy", [1, 2, -2], "A force times a length. Or a mass times a speed twice, which comes to the same."],
  ["Pressure", [1, -1, -2], "A force divided by an area. Two lengths go below, and one of them cancels."],
  ["Angle", [0, 0, 0], "A length divided by a length. Nothing is left."],
]
const RULES: Powers[] = [
  [0, 0, 1],
  [0, 0, -1],
  [0, 0, 2],
]
const HALF: Record<string, string> = { "0.5": "½", "-0.5": "⁻½", "1.5": "³⁄₂", "-1.5": "⁻³⁄₂" }
const power = (n: number) => (n === 1 ? "" : (HALF[String(n)] ?? raised(n)))
/** Powers as they are written, such as M L T⁻². */
const spell = (powers: Powers) =>
  ["M", "L", "T"].flatMap((sign, i) => (powers[i] ? [sign + power(powers[i])] : [])).join(" ") || "1, a pure number"
const built = ({ h, g, m }: Values): Powers => [m, h + g, 0 - 2 * g]
const isTime = (powers: Powers) => powers.join() === "0,0,1"

/** Square roots of h ÷ g, in seconds, for falls from 1 m to 20 m on Earth and 2 m on the Moon. */
const FALLS = [1, 3, 6, 10, 15, 20].map((h) => Math.sqrt(h / 9.81))
const ROOT2 = Math.SQRT2

function columns(sheet: Sheet, frame: FlatFrame<Memory>, powers: Powers, goal?: Powers) {
  const { width: W, height: H, small } = frame.room
  const mid = H * 0.5
  const gap = Math.min(W * 0.26, 170)
  const each = Math.min(H * 0.13, 92)
  const half = Math.min(gap * 0.3, 40)
  sheet.line(
    [
      [W / 2 - gap * 1.45, mid],
      [W / 2 + gap * 1.45, mid],
    ],
    color.ink,
    1.2,
  )
  for (const n of [-2, -1, 1, 2]) {
    const y = mid - n * each
    sheet.line(
      [
        [W / 2 - gap * 1.45, y],
        [W / 2 + gap * 1.45, y],
      ],
      color.edge,
      0.7,
      [2, 6],
    )
    sheet.write(fixed(n, 0), W / 2 - gap * 1.45 - 6, y, { size: small ? 13 : 15, align: "right" })
  }
  for (const [i, name] of ["mass", "length", "time"].entries()) {
    const x = W / 2 + (i - 1) * gap
    const fill = [color.plum, color.red, color.blue][i]
    const tall = frame.ease(`bar${i}`, powers[i], 9) * each
    if (Math.abs(tall) > 1) sheet.box(x - half, mid, half * 2, -tall, fill)
    else
      sheet.line(
        [
          [x - half, mid],
          [x + half, mid],
        ],
        fill,
        4,
      )
    if (goal) {
      const y = mid - goal[i] * each
      const edge: At[] = [
        [x - half - 7, mid],
        [x - half - 7, y],
        [x + half + 7, y],
        [x + half + 7, mid],
      ]
      sheet.line(edge, color.ink, 1.6, [4, 5])
    }
    sheet.write(["M", "L", "T"][i], x, mid + each * 2.45, { color: fill, size: small ? 20 : 25 })
    sheet.write(name, x, mid + each * 2.45 + 26, { size: small ? 14 : 16, italic: true })
  }
  if (goal)
    sheet.write("dashed: what a time is made of", W / 2, mid - each * 2.55, { size: small ? 14 : 17, italic: true })
}

function draw(sheet: Sheet, frame: FlatFrame<Memory>) {
  const { values, memory, room, on, ease, run, view } = frame
  const { width: W, height: H, small } = room
  const big = small ? 17 : 20

  sheet.layer(on("fall"), () => {
    const top = H * 0.2
    const ground = H * 0.82
    const edge = W * 0.42
    const x = W * 0.58
    const fallen = run("drop", 1.5, memory.drops)
    // Distance grows with the square of the time. The stone then rests for a moment.
    const k = memory.drops ? Math.min(1, fallen * 1.25) : 0
    sheet.shape(
      [
        [-10, top],
        [edge, top],
        [edge - 14, ground],
        [-10, ground],
      ],
      color.wash,
      color.ink,
    )
    sheet.line(
      [
        [edge, ground],
        [W + 10, ground],
      ],
      color.ink,
      1.2,
    )
    const mark = edge + (small ? 24 : 36)
    sheet.line(
      [
        [mark, top],
        [mark, ground],
      ],
      color.red,
      3,
    )
    for (const y of [top, ground])
      sheet.line(
        [
          [mark - 8, y],
          [mark + 8, y],
        ],
        color.red,
        2,
      )
    sheet.write("h", mark + 20, (top + ground) / 2, { color: color.red, size: 24, italic: true })
    const r = small ? 11 : 14
    for (let i = 0; i <= 5; i += 1)
      if (memory.drops && i / 5 <= k)
        sheet.layer(0.28, () => sheet.dot(x + 40, top - r + (i / 5) ** 2 * (ground - top), r))
    sheet.dot(x + 40, top - r + k * k * (ground - top), r)
    sheet.arrow([W * 0.86, H * 0.4], [W * 0.86, H * 0.54], color.quiet, 2)
    sheet.write("g", W * 0.86 + 20, H * 0.47, { size: 24, italic: true })
  })

  sheet.layer(on("grow"), () => {
    const k = values.finer
    const size = Math.min(W * 0.24, H * 0.24)
    const y = H * 0.56
    const places = [W * 0.18, W * 0.48, W * 0.8]
    const cut = (n: number, draw: (at: number) => void) => {
      for (let i = 0; i <= n; i += 1) draw(i / n)
    }
    const left = places.map((x) => x - size / 2)
    sheet.line(
      [
        [left[0], y],
        [left[0] + size, y],
      ],
      color.red,
      3,
    )
    cut(k, (at) =>
      sheet.line(
        [
          [left[0] + at * size, y - 9],
          [left[0] + at * size, y + 9],
        ],
        color.ink,
        1.2,
      ),
    )
    sheet.box(left[1], y - size, size, size, color.wash)
    cut(k, (at) => {
      sheet.line(
        [
          [left[1] + at * size, y - size],
          [left[1] + at * size, y],
        ],
        color.ink,
        1,
      )
      sheet.line(
        [
          [left[1], y - at * size],
          [left[1] + size, y - at * size],
        ],
        color.ink,
        1,
      )
    })
    sheet.line(
      [
        [left[1], y],
        [left[1] + size, y],
      ],
      color.red,
      3,
    )
    const s = size * 0.86
    const [dx, dy] = [s * 0.36, -s * 0.3]
    const x = left[2]
    sheet.shape(
      [
        [x, y - s],
        [x + dx, y - s + dy],
        [x + s + dx, y - s + dy],
        [x + s, y - s],
      ],
      color.ground,
    )
    sheet.shape(
      [
        [x + s, y],
        [x + s + dx, y + dy],
        [x + s + dx, y - s + dy],
        [x + s, y - s],
      ],
      color.edge,
    )
    sheet.box(x, y - s, s, s, color.wash)
    cut(k, (at) => {
      const a = at * s
      sheet.line(
        [
          [x + a, y],
          [x + a, y - s],
          [x + a + dx, y - s + dy],
        ],
        color.ink,
        1,
      )
      sheet.line(
        [
          [x, y - a],
          [x + s, y - a],
          [x + s + dx, y - a + dy],
        ],
        color.ink,
        1,
      )
      sheet.line(
        [
          [x + at * dx, y - s + at * dy],
          [x + s + at * dx, y - s + at * dy],
          [x + s + at * dx, y + at * dy],
        ],
        color.ink,
        1,
      )
    })
    sheet.line(
      [
        [x, y],
        [x + s, y],
      ],
      color.red,
      3,
    )
    for (const [i, n] of [k, k * k, k * k * k].entries()) {
      sheet.write(String(n), places[i], y + 38, { size: small ? 24 : 34, color: color.ink })
      sheet.write(["L", "L²", "L³"][i], places[i], y + 78, { size: big, color: color.red })
    }
  })

  sheet.layer(on("bars", "balance", "build"), () => {
    if (view === "balance") columns(sheet, frame, RULES[values.rule], [0, 0, 1])
    else if (view === "build") columns(sheet, frame, built(values), [0, 0, 1])
    else columns(sheet, frame, THINGS[values.what][1])
  })

  sheet.layer(on("graph"), () => {
    const axes = { x: small ? 56 : 110, right: W - (small ? 24 : 70), top: H * 0.2, base: H * 0.78 }
    const across = (t: number) => lerp(axes.x, axes.right, t / 1.6)
    const up = (t: number) => lerp(axes.base, axes.top, t / 2.4)
    sheet.axes(axes, "√(h ÷ g), s", "time to fall t, s")
    for (const t of [0, 0.5, 1, 1.5]) sheet.tick(fixed(t), across(t), axes)
    for (const t of [1, 2]) sheet.tick(fixed(t), up(t), axes, "beside")
    const slope = ease("slope", values.slope, 12)
    const end = Math.min(1.6, 2.4 / slope)
    const right = Math.abs(values.slope - ROOT2) < 0.015
    sheet.line(
      [
        [across(0), up(0)],
        [across(end), up(end * slope)],
      ],
      right ? color.red : color.quiet,
      2.4,
    )
    for (const x of FALLS) {
      sheet.line(
        [
          [across(x), up(x * ROOT2)],
          [across(x), clamp(up(x * slope), axes.top, axes.base)],
        ],
        color.edge,
        1.2,
      )
      sheet.dot(across(x), up(x * ROOT2), 5.5)
    }
  })
}

const TIME = "That is what a time is made of."

export const dimensions: FlatScene<Memory> = {
  flat: true,
  values: { rule: 1, finer: 3, what: 0, h: 1, g: 0, m: 0, slope: 1 },
  views: { fall: {}, grow: {}, bars: {}, balance: {}, build: {}, graph: {} },
  memory: () => ({ drops: 0 }),
  draw,
  readouts: {
    drop: (_, { drops }) => (drops ? "Drop it again" : "Drop the stone"),
    line: ({ finer }) => String(finer),
    square: ({ finer }) => String(finer ** 2),
    cube: ({ finer }) => String(finer ** 3),
    made: ({ what }) => `${THINGS[what][0]} is ${spell(THINGS[what][1])}. ${THINGS[what][2]}`,
    verdict: ({ rule }) =>
      [
        "Inside the root, L divided by L T⁻² leaves T². Its root is T. This one can be a time.",
        "Inside the root, L T⁻² divided by L leaves T⁻². Its root is T⁻¹, so this is one divided by a time. Throw it out.",
        "L divided by L T⁻² leaves T². This is a time multiplied by a time. Throw it out.",
      ][rule],
    build: (values) => {
      const powers = built(values)
      if (isTime(powers)) return `This makes ${spell(powers)}. ${TIME}`
      const wrong = [powers[0] && "a mass", powers[1] && "a length"].filter(Boolean)
      return `This makes ${spell(powers)}. ${
        wrong.length
          ? `There is still ${wrong.join(" and ")} in it.`
          : powers[2]
            ? "Only time is left, but to the wrong power."
            : ""
      }`
    },
    slope: ({ slope }) => slope.toFixed(2),
    fits: ({ slope }) => {
      const off = slope - ROOT2
      if (Math.abs(off) < 0.015) return "Your line goes through every dot."
      return off < 0 ? "Your line runs below the dots." : "Your line runs above the dots."
    },
  },
  tasks: {
    time: ({ values }) => ({ done: isTime(built(values)), says: `Now you have ${spell(built(values))}` }),
    slope: ({ values }) => ({
      done: Math.abs(values.slope - ROOT2) < 0.015,
      says: `Now the slope is ${values.slope.toFixed(2)}`,
    }),
  },
  press: {
    drop: ({ memory }) => {
      memory.drops += 1
    },
  },
}
