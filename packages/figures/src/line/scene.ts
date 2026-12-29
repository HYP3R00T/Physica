// The reader's own line, measured in a different way in each view.
import { type At, type Axes, clamp, color, fixed, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene, Room, State, Values } from "../kit/types.ts"
import { type Dot, placeAt, readyMade, type Stroke, strokeOf, walk, widestCut } from "./stroke.ts"

type Memory = {
  stroke: Stroke
  /** The length found with each size of step, for the graph. */
  found: [step: number, length: number][]
  own: boolean
  preset: number
  /** The line being drawn right now. Points are measured from the middle of the space. */
  pen?: Dot[]
  /** Counts the lines, so that what moves along one starts over for the next. */
  count: number
}
type Now = State<Memory>

/** How many pixels a typical screen has in a centimetre. A phone's are smaller. */
const perCm = ({ small }: Room) => (small ? 62 : 37.8)

const keep = (memory: Memory, raw: Dot[], room: Room) => {
  const cm = perCm(room)
  memory.stroke = strokeOf(raw, room.small ? 2 : 3)
  memory.found = Array.from({ length: 95 }, (_, i) => 0.3 + i * 0.05).map((step) => [
    step,
    walk(memory.stroke, step * cm).length / cm,
  ])
  memory.count += 1
}
const ready = (memory: Memory, room: Room) =>
  keep(memory, readyMade(memory.preset, Math.min(room.width * 0.56, room.height * 0.72)), room)

/** Until the reader moves the cut, it is where the detour is longest. */
const cutWell = (values: Values, { stroke }: Memory) => {
  values.cut = clamp(Math.round(widestCut(stroke) * 100), 5, 95)
}

const turnOf = ({ values, view }: { values: Values; view: string }) =>
  view === "arrow" ? (values.turn * Math.PI) / 180 : 0

function drawLine(sheet: Sheet, frame: FlatFrame<Memory>) {
  const { values, memory, room, view, on, ease, run } = frame
  const { width: W, height: H, small } = room
  if (memory.pen) {
    sheet.line(
      memory.pen.map(({ x, y }) => [W / 2 + x, H / 2 + y]),
      color.red,
      3,
    )
    return
  }
  const { stroke, count } = memory
  const cm = perCm(room)
  const asks = view === "ask" ? values.ask : -1
  const is = (...views: string[]) => views.includes(view)

  // The line stays exactly where it was drawn until a graph or a turn needs the room.
  const graph = is("walk", "clock")
  const wide = W - (small ? 40 : 110)
  const high = H * (graph ? (small ? 0.46 : 0.5) : 0.84)
  const fit =
    view === "arrow"
      ? Math.min(1, (Math.min(wide, high) / 2 - 8) / stroke.reach)
      : Math.min(1, wide / stroke.width, high / stroke.height)
  const stays = !graph && view !== "arrow"
  const inside = (at: number, size: number, room: number) => {
    const spare = Math.max(0, (room - size * fit) / 2)
    return fit < 1 ? clamp(at * fit, -spare, spare) : at
  }
  // A new line starts from where it was drawn.
  const k = ease(`k${count}`, fit, 5, 1)
  const dx = ease(`x${count}`, stays ? inside(stroke.middle[0], stroke.width, wide) : 0, 5, stroke.middle[0])
  const dy = ease(
    `y${count}`,
    stays ? inside(stroke.middle[1], stroke.height, high) : graph ? -H * (small ? 0.2 : 0.185) : 0,
    5,
    stroke.middle[1],
  )
  const turn = ease("turn", turnOf(frame), 14)
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const at = ({ x, y }: { x: number; y: number }): At => {
    const [u, v] = [(x - stroke.middle[0]) * k, (y - stroke.middle[1]) * k]
    return [W / 2 + dx + u * cos + v * sin, H / 2 + dy - u * sin + v * cos]
  }

  const line = stroke.places.map(at)
  const [a, z] = [line[0], line[line.length - 1]]
  const middle = at({ x: stroke.middle[0], y: stroke.middle[1] })
  /** A name beside an arrow, on the side away from the middle of the drawing. */
  const name = (words: string, from: At, to: At, fill: string, vector = true, along = 0.5) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1])
    if (long < 24) return
    const half: At = [from[0] + (to[0] - from[0]) * along, from[1] + (to[1] - from[1]) * along]
    let [nx, ny] = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long]
    if (nx * (half[0] - middle[0]) + ny * (half[1] - middle[1]) < 0) [nx, ny] = [-nx, -ny]
    sheet.write(words, half[0] + nx * 28, half[1] + ny * 24, { color: fill, size: small ? 17 : 20, bold: vector })
  }

  sheet.layer(ease("line", is("draw", "tasks", "clock") || asks > 0 ? 1 : view === "walk" ? 0.35 : 0.45), () =>
    sheet.line(line, color.red, 3),
  )

  const walking = view === "walk" || asks === 0
  sheet.layer(ease("walk", walking ? 1 : 0), () => {
    const { feet } = walk(stroke, values.step * cm)
    const upto = run("walk", 1.8, `${count} ${walking} ${view}`) * (feet.length - 1)
    const path: At[] = []
    for (const [i, foot] of feet.entries()) {
      if (i > upto + 1) break
      const [x, y] = at(foot)
      if (i <= upto) {
        path.push([x, y])
        continue
      }
      const [px, py] = at(feet[i - 1])
      const part = upto - i + 1
      path.push([px + (x - px) * part, py + (y - py) * part])
    }
    sheet.line(path, color.ink, 1.6)
    for (const foot of feet.slice(0, Math.floor(upto) + 1)) sheet.dot(...at(foot), values.step < 0.8 ? 2 : 3.4)
  })

  const clocked = view === "clock" || asks === 1
  // The pen is shown again at the speed it really had.
  const again = run("clock", clamp(stroke.time, 0.4, 8), `${count} ${asks === 1}`)
  const now = view === "clock" ? (values.moment / 100) * stroke.time : again * stroke.time
  sheet.layer(ease("clock", clocked ? 1 : 0), () => {
    const gap = [0.05, 0.1, 0.2, 0.5, 1, 2, 5].find((gap) => stroke.time / gap <= 16) ?? 10
    for (let t = 0; t <= now + 1e-6; t += gap) sheet.dot(...at(placeAt(stroke, "t", t)), 3.2)
    const [x, y] = at(placeAt(stroke, "t", now))
    sheet.ring(x, y, 8)
    sheet.write(`${now.toFixed(2)} s`, x + (x < W / 2 ? -48 : 48), y + (y < H * 0.25 ? -18 : 24), {
      color: color.ink,
      size: 18,
    })
  })

  const parts = on("arrow")
  const pieces = on("cut")
  sheet.layer(ease("way", is("arrow", "cut", "tasks") || asks === 2 ? 1 : 0), () => {
    sheet.layer(parts, () => {
      const corner: At = [z[0], a[1]]
      sheet.line([a, corner], color.blue, 1.5, [4, 5])
      sheet.line([corner, z], color.plum, 1.5, [4, 5])
      const look = { size: 20, italic: true }
      if (Math.abs(z[0] - a[0]) > 44)
        sheet.write("Δx", (a[0] + z[0]) / 2, a[1] + (z[1] < a[1] ? 22 : -20), { ...look, color: color.blue })
      if (Math.abs(z[1] - a[1]) > 34)
        sheet.write("Δy", z[0] + (z[0] > a[0] ? 26 : -26), (a[1] + z[1]) / 2, { ...look, color: color.plum })
    })
    sheet.part("way", () => sheet.arrow(a, z, color.ink, 2.6))
    sheet.layer(1 - Math.max(parts, pieces), () =>
      name(`${fixed(Math.hypot(stroke.dx, stroke.dy) / cm)} cm`, a, z, color.ink, false, 0.7),
    )
    sheet.layer(pieces, () => {
      const knot = at(placeAt(stroke, "s", (values.cut / 100) * stroke.length))
      sheet.part("first", () => {
        sheet.arrow(a, knot, color.blue, 2.6)
        name("a", a, knot, color.blue)
      })
      sheet.part("second", () => {
        sheet.arrow(knot, z, color.plum, 2.6)
        name("b", knot, z, color.plum)
      })
      sheet.ring(...knot, 6)
      sheet.part("way", () => name("Δr", a, z, color.ink))
    })
  })
  sheet.ring(...a, 5, color.red)
  if (k < 0.96) sheet.write("drawn smaller", W - 14, small ? 18 : 30, { size: 14, align: "right", italic: true })
  if (view === "draw" && !memory.own) sheet.write("draw here", W / 2, H - (small ? 18 : 64), { size: 18, italic: true })

  const axes: Axes = small
    ? { x: 50, right: W - 26, top: H * 0.64, base: H - 46 }
    : { x: 100, right: W - 90, top: H * 0.66, base: H * 0.88 }
  sheet.layer(on("walk"), () => {
    const whole = stroke.length / cm
    const low = Math.min(...memory.found.map(([, length]) => length)) * 0.96
    const across = (step: number) => axes.x + (step / 5.2) * (axes.right - axes.x)
    const up = (length: number) => axes.base - ((length - low) / (whole * 1.01 - low)) * (axes.base - axes.top)
    sheet.axes(axes, "size of the step, cm", "length found, cm")
    for (const step of [1, 2, 3, 4, 5]) sheet.tick(String(step), across(step), axes)
    sheet.tick(fixed(whole), up(whole), axes, "beside")
    sheet.line(
      [
        [axes.x, up(whole)],
        [axes.right, up(whole)],
      ],
      color.red,
      1.2,
      [3, 5],
    )
    sheet.write("s", axes.right + 14, up(whole), { color: color.red, size: 18, italic: true })
    sheet.line(
      memory.found.map(([step, length]) => [across(step), up(length)]),
      color.ink,
      1.4,
    )
    sheet.dot(across(values.step), up(walk(stroke, values.step * cm).length / cm), 6)
  })
  sheet.layer(on("clock"), () => {
    const across = (t: number) => axes.x + (t / stroke.time) * (axes.right - axes.x)
    const up = (s: number) => axes.base - (s / stroke.length) * (axes.base - axes.top)
    const place = placeAt(stroke, "t", now)
    sheet.axes(axes, "time, s", "distance, cm")
    sheet.tick("0", axes.x, axes)
    sheet.tick(fixed(stroke.time), axes.right, axes)
    sheet.tick(fixed(stroke.length / cm), axes.top, axes, "beside")
    sheet.line(
      [
        [across(0), up(0)],
        [across(stroke.time), up(stroke.length)],
      ],
      color.quiet,
      1.3,
      [3, 5],
    )
    const curve = (places: { t: number; s: number }[]) => places.map(({ t, s }): At => [across(t), up(s)])
    sheet.line(curve(stroke.places), color.edge, 2)
    sheet.line(curve([...stroke.places.filter(({ t }) => t <= now), place]), color.red, 2.6)
    sheet.dot(across(place.t), up(place.s), 6)
  })
}

/** Adds the rounded numbers that the reader sees, so that the sum on the page is right. */
const sum = (a: number, b: number) =>
  `${fixed(a)} + ${fixed(b)} = ${fixed(Number(a.toFixed(1)) + Number(b.toFixed(1)))} cm`

const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(b.x - a.x, b.y - a.y)
const straight = ({ dx, dy }: Stroke) => Math.hypot(dx, dy)
const about = ({ memory: { stroke, own }, room }: Now) =>
  own
    ? `This one: distance ${fixed(stroke.length / perCm(room))} cm, displacement ${fixed(straight(stroke) / perCm(room))} cm`
    : "Draw in the space to try"

export const line: FlatScene<Memory> = {
  flat: true,
  values: { ask: 0, step: 3, moment: 100, turn: 0, cut: 77 },
  views: { draw: {}, ask: {}, walk: {}, clock: {}, arrow: {}, cut: {}, tasks: {} },
  memory: (room) => {
    const memory = { own: false, preset: 0, count: 0 } as Memory
    ready(memory, room)
    return memory
  },
  resized: ({ memory, room }) => {
    if (!memory.own) ready(memory, room)
  },
  draw: drawLine,
  readouts: {
    another: (_, { own, preset }) => (own || preset ? "Use another ready-made line" : "Use a ready-made line"),
    answer: ({ ask }, { stroke }, { room }) => {
      const cm = perCm(room)
      return [
        `Walk along it in equal steps and count them. Small enough steps give ${fixed(stroke.length / cm)} cm.`,
        `Start a clock when the pen goes down and stop it when the pen lifts. It took ${stroke.time.toFixed(2)} s.`,
        `Lay a ruler from start to end, and note which way it points. The end is ${fixed(straight(stroke) / cm)} cm away.`,
        "There is nothing to do to it that would settle this. Two careful people can look at the same line and disagree for good.",
      ][ask]
    },
    walked: ({ step }, { stroke }, { room }) => {
      const { steps, rest, length } = walk(stroke, step * perCm(room))
      return `${steps} ${steps === 1 ? "step" : "steps"}${rest > 0.5 ? " and a bit" : ""}, or ${fixed(length / perCm(room))} cm`
    },
    moment: ({ moment }, { stroke }) => `${((moment / 100) * stroke.time).toFixed(2)} s`,
    cut: (values) => `${values.cut}% of the way`,
    s: (_, { stroke }, { room }) => fixed(stroke.length / perCm(room)),
    t: (_, { stroke }) => stroke.time.toFixed(2),
    // From the rounded numbers beside it, so that the sum on the page is right.
    v: (_, { stroke }, { room }) =>
      fixed(Number((stroke.length / perCm(room)).toFixed(1)) / Math.max(0.01, Number(stroke.time.toFixed(2)))),
    x: (_, { stroke }, state) => {
      const turn = turnOf(state)
      return fixed((stroke.dx * Math.cos(turn) + stroke.dy * Math.sin(turn)) / perCm(state.room))
    },
    y: (_, { stroke }, state) => {
      const turn = turnOf(state)
      return fixed((stroke.dx * Math.sin(turn) - stroke.dy * Math.cos(turn)) / perCm(state.room))
    },
    r: (_, { stroke }, { room }) => fixed(straight(stroke) / perCm(room)),
    arrows: (values, memory, { room }) => {
      const { stroke } = memory
      const knot = placeAt(stroke, "s", (values.cut / 100) * stroke.length)
      const [a, z] = [stroke.places[0], stroke.places[stroke.places.length - 1]]
      return sum(apart(a, knot) / perCm(room), apart(knot, z) / perCm(room))
    },
    pieces: (values, memory, { room }) => {
      const first = ((values.cut / 100) * memory.stroke.length) / perCm(room)
      return sum(first, memory.stroke.length / perCm(room) - first)
    },
  },
  tasks: {
    loop: (state) => ({
      done:
        state.memory.own &&
        state.memory.stroke.length / perCm(state.room) >= 10 &&
        straight(state.memory.stroke) <= state.memory.stroke.length * 0.04,
      says: about(state),
    }),
    straight: (state) => ({
      done: state.memory.own && straight(state.memory.stroke) >= state.memory.stroke.length * 0.985,
      says: about(state),
    }),
  },
  press: {
    another: ({ values, memory, room }) => {
      if (!memory.own) memory.preset += 1
      memory.own = false
      ready(memory, room)
      cutWell(values, memory)
    },
  },
  hand: {
    down: ({ x, y, time }, { memory, room }) => {
      memory.pen = [{ x: x - room.width / 2, y: y - room.height / 2, t: time }]
      return true
    },
    move: ({ x, y, time }, { memory, room }) => {
      const dot = { x: x - room.width / 2, y: y - room.height / 2, t: time }
      const last = memory.pen?.at(-1)
      if (last && dot.t > last.t && apart(last, dot) > 0.5) memory.pen?.push(dot)
    },
    up: (_, { values, memory, room }) => {
      const pen = memory.pen ?? []
      memory.pen = undefined
      const length = pen.reduce((sum, dot, i) => sum + (i ? apart(pen[i - 1], dot) : 0), 0)
      // A tap or a tiny mark leaves the old line in place.
      if (pen.length < 5 || length < perCm(room) * 1.2) return
      memory.own = true
      keep(memory, pen, room)
      cutWell(values, memory)
    },
  },
}
