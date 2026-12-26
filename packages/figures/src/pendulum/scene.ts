// Everything the pendulum lessons show, in metres and seconds: two swings, two pendulums, and one that draws its graph.
import { clamp, color, faint, type Look, type Pen, TAU } from "../kit/pen.ts"
import type { Frame, Point, Scene, Values } from "../kit/types.ts"
import { angleAt, EARTH, MOON, period, smallPeriod } from "./physics.ts"

const radians = (degrees: number) => (degrees * Math.PI) / 180

/** Where the two swings and the two pendulums start from. */
const SMALL = radians(16)

const count = (time: number, length: number, angle: number, gravity: number) => {
  const swings = Math.floor(time / period(length, angle, gravity) + 0.001)
  return `${swings} full ${swings === 1 ? "swing" : "swings"}`
}

const SWING = { length: 2.5, beam: 2.95 }

function drawSwings(pen: Pen, { time, values, shown }: Frame) {
  const { length, beam } = SWING
  const theta = angleAt(time, length, SMALL, values.gravity)
  const alpha = shown("swings")
  const look: Look = { alpha, part: "frame" }
  // `down` is the distance from the beam, `ahead` the distance in front of the ropes.
  const place = (down: number, ahead: number, z: number): Point => [
    down * Math.sin(theta) + ahead * Math.cos(theta),
    beam - down * Math.cos(theta) + ahead * Math.sin(theta),
    z,
  ]

  if (alpha > 0.01) {
    pen.rod([0, beam, -1.35], [0, beam, 1.35], 0.05, color.dark, look)
    for (const z of [-1.35, 1.35]) {
      for (const x of [-0.95, 0.95]) pen.rod([0, beam, z], [x, 0, z], 0.04, color.body, look)
    }
    pen.polygon(
      [
        [-1.7, 0, -1.7],
        [1.7, 0, -1.7],
        [1.7, 0, 1.7],
        [-1.7, 0, 1.7],
      ],
      undefined,
      faint(color.ink, 0.2),
      look,
    )

    const people = [
      { z: 0.65, name: "Adult, 80 kg", part: "adult", fill: color.red, head: 0.13, neck: 1.9, wide: 0.13, leg: 0.46 },
      {
        z: -0.65,
        name: "Child, 30 kg",
        part: "child",
        fill: color.teal,
        head: 0.105,
        neck: 2.13,
        wide: 0.09,
        leg: 0.3,
      },
    ]
    for (const { z, name, part, fill, head, neck, wide, leg } of people) {
      const person: Look = { alpha, part }
      for (const side of [-0.24, 0.24]) {
        pen.line([[0, beam, z + side], place(2.62, 0, z + side)], color.ink, { ...person, width: 1.4 })
        pen.rod(place(neck + 0.1, 0, z + side * 0.45), place(neck + 0.2, 0.02, z + side), 0.032, fill, person, 8)
      }
      pen.rod(place(2.62, 0, z - 0.28), place(2.62, 0, z + 0.28), 0.03, color.dark, person, 8)
      pen.rod(place(2.56, 0, z), place(neck, -0.03, z), wide, fill, person)
      for (const side of [-0.08, 0.08]) {
        const knee = place(2.54, leg, z + side)
        pen.rod(place(2.54, 0.04, z + side), knee, 0.055, fill, person, 8)
        pen.rod(knee, place(2.54 + leg * 0.9, leg + 0.04, z + side), 0.045, fill, person, 8)
      }
      const crown = place(neck - head * 1.05, -0.03, z)
      pen.ball(crown, head, color.brass, person)
      const way = part === "adult" ? -1 : 1
      pen.callout(name, crown, [way * 58, -34], { alpha: alpha * shown("names"), part })
    }
    pen.over({ alpha: alpha * shown("names") }, () => {
      const words = count(time, length, SMALL, values.gravity)
      pen.write(words, pen.width / 2, pen.height - 18, color.ink, { align: "center", bold: true })
    })
  }

  const point = shown("point")
  if (point > 0.01) {
    const pivot: Point = [0, beam, 0.65]
    const mass = place(length, 0, 0.65)
    pen.line([pivot, mass], color.ink, { alpha: point, part: "string", width: 2, back: -2 })
    pen.dot(mass, pen.small ? 7 : 10, color.red, { alpha: point, part: "bob" })
    pen.dot(pivot, 4, color.ink, { alpha: point, part: "pivot" })
    pen.line([pivot, [0, beam - length - 0.1, 0.65]], color.ink, { alpha: point, width: 1, dash: [6, 4], above: true })
    pen.dimension(pivot, mass, "ℓ", theta > 0 ? -30 : 30, { alpha: point, part: "length", math: true })
    pen.callout("Pivot", pivot, [-52, -26], { alpha: point, part: "pivot" })
    pen.callout("All the mass, at one point", mass, [44, 40], { alpha: point, part: "bob" })
  }
}

type Hung = { x: number; length: number; angle: number; fill: string; part: string; says: string }

/** Two pendulums on one beam, let go at the same moment. */
function drawPair(pen: Pen, time: number, alpha: number, beam: number, size: number, both: Hung[]) {
  if (alpha < 0.01) return
  const reach = 1.6 * both[1].x
  pen.box([-reach, beam, -size], [reach, beam + size, size], color.body, { alpha, part: "frame" })
  for (const { x, length, angle, fill, part, says } of both) {
    const look = { alpha, part }
    const theta = angleAt(time, length, angle)
    const pivot: Point = [x, beam, 0]
    const bob: Point = [x + length * Math.sin(theta), beam - length * Math.cos(theta), 0]
    pen.line([pivot, [x, beam - length - size, 0]], color.ink, { ...look, width: 1, dash: [6, 4] })
    pen.line([pivot, bob], color.ink, { ...look, width: 1.6 })
    pen.ball(bob, size, fill, look)
    pen.label(says, [x, beam + size, 0], [0, -18], color.ink, { ...look, align: "center" })
    const words = count(time, length, angle, EARTH)
    pen.label(words, [x, beam - length - size * 1.4, 0], [0, 20], color.ink, { ...look, align: "center", bold: true })
  }
}

const drawPairs = (pen: Pen, { time, values, shown }: Frame) => {
  drawPair(pen, time, shown("angles"), 1.22, 0.06, [
    { x: -0.5, length: 1, angle: SMALL / 2, fill: color.brass, part: "one", says: "Pulled back 8°" },
    { x: 0.5, length: 1, angle: SMALL, fill: color.teal, part: "other", says: "Pulled back 16°" },
  ])
  drawPair(pen, time, shown("lengths"), 4.3, 0.13, [
    { x: -1.1, length: 1, angle: SMALL, fill: color.brass, part: "one", says: "1 m long" },
    { x: 1.1, length: values.longer, angle: SMALL, fill: color.teal, part: "other", says: `${values.longer} m long` },
  ])
}

const PAPER = { half: 1.08, long: 3.3, speed: 0.62, front: 0.22, y: 0.012 }

function drawWriter(pen: Pen, { time, values, camera, shown }: Frame) {
  const rig = shown("writer")
  if (rig < 0.01) return
  const { half, long, speed, front, y } = PAPER
  const { length, gravity } = { length: values.length, gravity: EARTH }
  const from = radians(values.angle)
  const T = period(length, from, gravity)
  const top = 1.22
  const theta = angleAt(time, length, from, gravity)
  const pivot: Point = [0, top, 0]
  const bob: Point = [length * Math.sin(theta), top - length * Math.cos(theta), 0]
  // How far the reader has moved round to looking straight down, where the object has become a graph.
  const graph = clamp((camera.pitch - 60) / 25, 0, 1) * clamp(-camera.yaw / 90, 0, 1)
  const solid = rig * (1 - 0.8 * graph)

  const stand: Look = { alpha: solid, part: "stand" }
  pen.box([1.12, -0.1, -0.34], [1.5, 0, 0.34], color.body, { ...stand, back: 0.6 })
  pen.rod([1.3, 0, 0], [1.3, top + 0.12, 0], 0.028, color.dark, stand)
  pen.rod([1.38, top, 0], [-0.09, top, 0], 0.022, color.dark, stand)

  // The paper slides away at a steady speed, so a mark made s seconds ago is s × speed away.
  const sheet: Look = { alpha: rig, part: "paper" }
  const corners: Point[] = [
    [-half, y, front],
    [half, y, front],
    [half, y, -long],
    [-half, y, -long],
  ]
  pen.polygon(corners, color.paper, faint(color.ink, 0.55), { ...sheet, back: 3 })
  for (let second = Math.floor(time * 4) / 4; (time - second) * speed < long; second -= 0.25) {
    const z = -(time - second) * speed
    const shade = Math.abs(second - Math.round(second)) < 0.01 ? 0.26 : 0.09
    pen.line(
      [
        [-half, y, z],
        [half, y, z],
      ],
      faint(color.ink, shade),
      { ...sheet, width: 1, back: 2.8 },
    )
  }
  pen.line(
    [
      [0, y, front],
      [0, y, -long],
    ],
    faint(color.ink, 0.5),
    { ...sheet, width: 1, back: 2.7 },
  )
  const trace = (across: (t: number) => number) => {
    const points: Point[] = []
    for (let ago = 0; ago * speed < long && ago <= time; ago += 0.025) {
      points.push([across(time - ago), y, -ago * speed])
    }
    return points
  }
  const rule = shown("rule") * rig
  if (rule > 0.01) {
    const small = smallPeriod(length, gravity)
    const points = trace((t) => length * Math.sin(from * Math.cos((TAU * t) / small)))
    pen.line(points, color.teal, { alpha: rule, part: "rule", width: 2, back: 2.6, dash: [7, 6] })
  }
  const curve: Look = { alpha: rig, part: "curve" }
  const drawn = trace((t) => length * Math.sin(angleAt(t, length, from, gravity)))
  pen.line(drawn, color.red, { ...curve, width: 3, back: 2.5 })
  pen.line([bob, [bob[0], y, 0]], faint(color.red, 0.8), {
    ...curve,
    alpha: rig * (1 - graph),
    width: 1.2,
    dash: [2, 4],
  })

  pen.line([pivot, bob], color.ink, { alpha: solid, part: "string", width: 1.6 })
  pen.ball(pivot, 0.026, color.dark, stand)
  pen.ball(bob, 0.095, color.brass, { alpha: solid, part: "bob" })
  pen.dot([bob[0], y, 0], pen.small ? 4 : 6, color.red, { ...curve, alpha: rig * graph })

  const marks = shown("marks") * rig
  const lastPeak = Math.floor(time / T) * T
  if (marks > 0.01 && lastPeak >= T) {
    const edge = length * Math.sin(from)
    const peak = (t: number): Point => [edge, y, -(time - t) * speed]
    if ((time - lastPeak + T) * speed < long) {
      const offset = pen.small ? 20 : 30
      pen.dimension(peak(lastPeak - T), peak(lastPeak), "𝑇", offset, {
        alpha: marks,
        part: "period",
        math: true,
        ground: edge > half - 0.2 ? color.ground : color.paper,
      })
    }
  }
  const measured = shown("length") * rig * (1 - graph)
  if (measured > 0.01) {
    pen.dimension(pivot, bob, "ℓ", theta > 0 ? -32 : 32, { alpha: measured, part: "length", math: true })
    pen.arrow([-1.5, top - 0.1, 0], [-1.5, top - 0.6, 0], color.violet, { alpha: measured, part: "gravity", width: 3 })
    pen.label("𝑔", [-1.5, top - 0.35, 0], [16, 0], color.violet, { alpha: measured, part: "gravity", math: true })
  }
  const axes = rig * graph
  if (axes > 0.01) {
    pen.label("time", [-half, y, -long / 2], [0, 16], color.quiet, { alpha: axes, align: "center" })
    pen.arrow([-half - 0.12, y, -long / 2 + 0.25], [-half - 0.12, y, -long / 2 + 0.75], color.quiet, {
      alpha: axes,
      width: 1.4,
    })
    pen.label("one side", [half, y, -long], [0, -14], color.red, { alpha: axes, part: "curve" })
    pen.label("the other", [-half, y, -long], [0, 16], color.red, { alpha: axes, part: "curve" })
  }
  const names = shown("names") * rig * (1 - graph)
  if (names > 0.01) {
    pen.callout("Bob", bob, [54, 26], { alpha: names, part: "bob" })
    pen.callout("Paper, sliding away", [-0.7, y, -2.5], [-6, -60], { alpha: names, part: "paper" })
  }
}

const object = { yaw: -38, pitch: 27, distance: 5.3, x: 0.2, y: 0.42, z: -1, depth: 1 }
// Turned so that time runs from left to right, as in any other graph.
const above = { yaw: -90, pitch: 90, distance: 4.7, x: 0, y: 0, z: -1.5, depth: 0 }
const beside = { yaw: 52, pitch: 9, distance: 6.6, x: 0.15, y: 1.42, z: 0, depth: 1 }
const seconds = (value: number) => `${value.toFixed(2)} s`

export const pendulum: Scene = {
  values: { longer: 4, length: 1, angle: 25, gravity: EARTH },
  views: {
    swings: { camera: beside, show: { swings: 1, names: 1 }, set: { gravity: EARTH }, held: true },
    model: { camera: { ...beside, yaw: 18, distance: 6.2 }, show: { swings: 0.16, point: 1 }, set: { gravity: EARTH } },
    angles: {
      camera: { yaw: 0, pitch: 3, distance: 3.1, x: 0, y: 0.7, z: 0, depth: 1 },
      show: { angles: 1 },
      held: true,
    },
    lengths: {
      camera: { yaw: 0, pitch: 3, distance: 7.6, x: 0, y: 2.25, z: 0, depth: 1 },
      show: { lengths: 1 },
      set: { longer: 4 },
      held: true,
    },
    paper: {
      camera: object,
      show: { writer: 1, names: 1 },
      set: { length: 1, angle: 25 },
      start: 5.4,
      side: "object",
      other: "graph",
    },
    graph: {
      camera: above,
      show: { writer: 1, marks: 1 },
      set: { length: 1, angle: 25 },
      start: 5.4,
      side: "graph",
      other: "paper",
    },
    formula: {
      camera: { ...object, yaw: -32, pitch: 20 },
      show: { writer: 1, marks: 1, length: 1 },
      set: { length: 1, angle: 25 },
      start: 5.4,
    },
    limits: {
      camera: above,
      show: { writer: 1, rule: 1 },
      set: { length: 1, angle: 60 },
      start: 5.4,
      loop: 14,
      side: "graph",
      other: "limits-object",
    },
    "limits-object": {
      camera: object,
      show: { writer: 1, rule: 1 },
      set: { length: 1, angle: 60 },
      start: 5.4,
      loop: 14,
      side: "object",
      other: "limits",
    },
    moon: { camera: beside, show: { swings: 1, names: 1 }, set: { gravity: MOON }, held: true },
  },
  draw(pen, frame) {
    drawSwings(pen, frame)
    drawPairs(pen, frame)
    drawWriter(pen, frame)
  },
  readouts: {
    period: ({ length, angle }) => seconds(period(length, radians(angle))),
    rule: ({ length }) => seconds(smallPeriod(length)),
    late: ({ length, angle }: Values) => {
      const late = (period(length, radians(angle)) / smallPeriod(length) - 1) * 100
      return `${late.toFixed(1)}%`
    },
  },
}
