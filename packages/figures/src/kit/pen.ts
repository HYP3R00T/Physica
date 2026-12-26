// Draws solid things and labels on a flat canvas, like a working drawing seen from any side. There is no WebGL and no
// library: shapes are projected, shaded by which way they face, sorted from far to near, and painted.
import type { Camera, Point } from "./types.ts"

/** The part of the canvas API that the pen uses. `still.ts` implements the same part to write SVG. */
export type Surface = Pick<
  CanvasRenderingContext2D,
  | "arc"
  | "beginPath"
  | "clearRect"
  | "closePath"
  | "createRadialGradient"
  | "fill"
  | "fillRect"
  | "fillStyle"
  | "fillText"
  | "font"
  | "globalAlpha"
  | "lineCap"
  | "lineJoin"
  | "lineTo"
  | "lineWidth"
  | "measureText"
  | "moveTo"
  | "setLineDash"
  | "stroke"
  | "strokeStyle"
  | "strokeText"
  | "textAlign"
  | "textBaseline"
>

export const color = {
  ink: "#17191b",
  quiet: "#5b6164",
  ground: "#e6e9e3",
  body: "#b9c0bf",
  dark: "#6d7678",
  brass: "#c79a3f",
  paper: "#ffffff",
  red: "#b82d0f",
  teal: "#00736a",
  violet: "#6a3aa6",
}

export const TAU = Math.PI * 2
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

const channels = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))
const blend = (a: number[], b: number[], k: number) => a.map((value, i) => lerp(value, b[i], k))
const css = (rgb: number[], alpha = 1) => `rgba(${rgb.map(Math.round).join(",")},${alpha})`
export const faint = (hex: string, alpha: number) => css(channels(hex), alpha)

const TEXT = "Barlow, Arial, sans-serif"
const MATH = '"STIX Two Math", "Cambria Math", serif'

export type Look = {
  /** The name that `<Part>` uses to pick this out. */
  part?: string
  alpha?: number
  /** Moves the shape back (positive) or forward (negative) when shapes are sorted. */
  back?: number
  width?: number
  dash?: number[]
  /** Paint after everything else, as labels are. */
  above?: boolean
}
type TextLook = { align?: CanvasTextAlign; size?: number; math?: boolean; ground?: string; bold?: boolean }
type Job = { depth: number; alpha: number; part?: string; paint: () => void }
type Screen = [x: number, y: number, depth: number, scale: number]

export class Pen {
  width = 0
  height = 0
  /** The part a reader is pointing at. Everything else fades. */
  highlight?: string
  #surface: Surface
  #solid: Job[] = []
  #above: Job[] = []
  #camera = { x: 0, y: 0, z: 0, cosYaw: 1, sinYaw: 0, cosPitch: 1, sinPitch: 0, distance: 1, depth: 1, scale: 1 }

  constructor(surface: Surface) {
    this.#surface = surface
  }

  get small() {
    return this.width < 460
  }

  begin(width: number, height: number, camera: Camera) {
    this.width = width
    this.height = height
    const yaw = (camera.yaw * Math.PI) / 180
    const pitch = (camera.pitch * Math.PI) / 180
    this.#camera = {
      ...camera,
      cosYaw: Math.cos(yaw),
      sinYaw: Math.sin(yaw),
      cosPitch: Math.cos(pitch),
      sinPitch: Math.sin(pitch),
      scale: Math.min(height * 1.5, width * 1.2),
    }
    const surface = this.#surface
    surface.globalAlpha = 1
    surface.clearRect(0, 0, width, height)
    surface.lineJoin = "round"
    surface.lineCap = "round"
    this.#solid = []
    this.#above = []
  }

  end() {
    this.#solid.sort((a, b) => b.depth - a.depth)
    for (const job of [...this.#solid, ...this.#above]) {
      const faded = this.highlight !== undefined && job.part !== this.highlight
      this.#surface.globalAlpha = job.alpha * (faded ? 0.16 : 1)
      job.paint()
    }
    this.#surface.globalAlpha = 1
  }

  /** Where a point of the scene lands on the canvas. */
  project([px, py, pz]: Point): Screen {
    const c = this.#camera
    const x = px - c.x
    const y = py - c.y
    const z = pz - c.z
    const right = x * c.cosYaw - z * c.sinYaw
    const up = -x * c.sinPitch * c.sinYaw + y * c.cosPitch - z * c.sinPitch * c.cosYaw
    const away = -(x * c.cosPitch * c.sinYaw + y * c.sinPitch + z * c.cosPitch * c.cosYaw)
    const scale = c.scale / lerp(c.distance, Math.max(0.3, c.distance + away), c.depth)
    return [this.width / 2 + right * scale, this.height / 2 - up * scale, away, scale]
  }

  /** How squarely a surface faces the reader: positive if they can see it. */
  #facing(n: number[]) {
    const c = this.#camera
    return n[0] * c.cosPitch * c.sinYaw + n[1] * c.sinPitch + n[2] * c.cosPitch * c.cosYaw
  }

  #shade(base: string, n: number[]) {
    const light = clamp(n[0] * -0.45 + n[1] * 0.75 + n[2] * 0.48, 0, 1)
    const own = channels(base)
    return css(blend(blend(own, channels(color.dark), 0.5), blend(own, channels(color.paper), 0.35), light))
  }

  #add(depth: number, look: Look, paint: () => void) {
    const alpha = look.alpha ?? 1
    if (alpha < 0.01) return
    const list = look.above ? this.#above : this.#solid
    list.push({ depth: depth + (look.back ?? 0), alpha, part: look.part, paint })
  }

  /** Paint on top of the drawing, in canvas coordinates. */
  over(look: Look, paint: (surface: Surface) => void) {
    this.#add(0, { ...look, above: true }, () => paint(this.#surface))
  }

  #trace(points: Screen[]) {
    this.#surface.beginPath()
    for (const [i, [x, y]] of points.entries()) {
      if (i) this.#surface.lineTo(x, y)
      else this.#surface.moveTo(x, y)
    }
  }

  polygon(points: Point[], fill: string | undefined, edge: string | undefined, look: Look = {}) {
    const screen = points.map((point) => this.project(point))
    const depth = screen.reduce((sum, point) => sum + point[2], 0) / screen.length
    this.#add(depth, look, () => {
      this.#trace(screen)
      this.#surface.closePath()
      if (fill) {
        this.#surface.fillStyle = fill
        this.#surface.fill()
      }
      if (edge) {
        this.#surface.strokeStyle = edge
        this.#surface.lineWidth = look.width ?? 1
        this.#surface.stroke()
      }
    })
  }

  line(points: Point[], stroke: string, look: Look = {}) {
    if (points.length < 2) return
    const screen = points.map((point) => this.project(point))
    const depth = screen.reduce((sum, point) => sum + point[2], 0) / screen.length
    this.#add(depth, look, () => {
      this.#trace(screen)
      this.#surface.strokeStyle = stroke
      this.#surface.lineWidth = look.width ?? 1.5
      this.#surface.setLineDash(look.dash ?? [])
      this.#surface.stroke()
      this.#surface.setLineDash([])
    })
  }

  box([x0, y0, z0]: Point, [x1, y1, z1]: Point, fill: string, look: Look = {}) {
    const faces: [number[], Point[]][] = [
      [
        [0, 1, 0],
        [
          [x0, y1, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
      ],
      [
        [0, 0, 1],
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
      ],
      [
        [0, 0, -1],
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
      ],
      [
        [1, 0, 0],
        [
          [x1, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x1, y1, z0],
        ],
      ],
      [
        [-1, 0, 0],
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
      ],
    ]
    for (const [normal, corners] of faces) {
      if (this.#facing(normal) > -0.02) this.polygon(corners, this.#shade(fill, normal), faint(color.ink, 0.55), look)
    }
  }

  rod(from: Point, to: Point, radius: number, fill: string, look: Look = {}, sides = 12) {
    const along = to.map((value, i) => value - from[i])
    const length = Math.hypot(...along)
    const axis = along.map((value) => value / length)
    const helper = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    const cross = (a: number[], b: number[]) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ]
    const side = cross(axis, helper)
    const size = Math.hypot(...side)
    const u = side.map((value) => value / size)
    const v = cross(axis, u)
    const normal = (angle: number) => u.map((_, i) => Math.cos(angle) * u[i] + Math.sin(angle) * v[i])
    const rim = (angle: number, centre: Point) => {
      const n = normal(angle)
      return centre.map((value, i) => value + radius * n[i]) as Point
    }
    const edge = faint(color.ink, 0.55)
    const turn = TAU / sides
    for (let i = 0; i < sides; i += 1) {
      const middle = normal((i + 0.5) * turn)
      if (this.#facing(middle) < -0.05) continue
      const face = this.#shade(fill, middle)
      const strip = [rim(i * turn, from), rim(i * turn, to), rim((i + 1) * turn, to), rim((i + 1) * turn, from)]
      this.polygon(strip, face, face, { ...look, width: 0.6 })
      for (const [next, corner] of [
        [i - 0.5, i],
        [i + 1.5, i + 1],
      ]) {
        if (this.#facing(normal(next * turn)) >= -0.05) continue
        const line = [rim(corner * turn, from), rim(corner * turn, to)]
        this.line(line, edge, { ...look, width: 1, back: (look.back ?? 0) - 0.01 })
      }
    }
    for (const [centre, sign] of [
      [from, -1],
      [to, 1],
    ] as const) {
      const n = axis.map((value) => value * sign)
      if (this.#facing(n) <= 0) continue
      const cap = Array.from({ length: 18 }, (_, i) => rim((i / 18) * TAU, centre))
      this.polygon(cap, this.#shade(fill, n), edge, { ...look, back: (look.back ?? 0) - 0.02 })
    }
  }

  ball(centre: Point, radius: number, fill: string, look: Look = {}) {
    const [x, y, depth, scale] = this.project(centre)
    const r = radius * scale
    this.#add(depth - radius, look, () => {
      const surface = this.#surface
      const own = channels(fill)
      const shine = surface.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r * 1.05)
      shine.addColorStop(0, css(blend(own, [255, 255, 255], 0.6)))
      shine.addColorStop(0.45, fill)
      shine.addColorStop(1, css(blend(own, channels(color.dark), 0.75)))
      surface.beginPath()
      surface.arc(x, y, r, 0, TAU)
      surface.fillStyle = shine
      surface.fill()
      surface.strokeStyle = faint(color.ink, 0.55)
      surface.lineWidth = 1
      surface.stroke()
    })
  }

  dot(at: Point, radius: number, fill: string, look: Look = {}) {
    const [x, y] = this.project(at)
    this.over(look, (surface) => {
      surface.beginPath()
      surface.arc(x, y, radius, 0, TAU)
      surface.fillStyle = fill
      surface.fill()
    })
  }

  arrow(from: Point, to: Point, stroke: string, look: Look = {}) {
    const a = this.project(from)
    const b = this.project(to)
    this.over(look, () => this.#arrow(a, b, stroke, look.width ?? 3))
  }

  #arrow(from: number[], to: number[], stroke: string, width: number) {
    const surface = this.#surface
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    if (length < 2) return
    const x = (to[0] - from[0]) / length
    const y = (to[1] - from[1]) / length
    const head = Math.min(4 * width, length * 0.6)
    surface.strokeStyle = stroke
    surface.lineWidth = width
    surface.beginPath()
    surface.moveTo(from[0], from[1])
    surface.lineTo(to[0] - x * head * 0.8, to[1] - y * head * 0.8)
    surface.stroke()
    surface.beginPath()
    surface.moveTo(to[0], to[1])
    surface.lineTo(to[0] - x * head - y * head * 0.45, to[1] - y * head + x * head * 0.45)
    surface.lineTo(to[0] - x * head + y * head * 0.45, to[1] - y * head - x * head * 0.45)
    surface.closePath()
    surface.fillStyle = stroke
    surface.fill()
  }

  /** Words at a place on the canvas, kept inside it, with the ground colour behind so that lines don't cross them. */
  write(words: string, x: number, y: number, fill: string, look: TextLook = {}) {
    const surface = this.#surface
    const size = look.size ?? (look.math ? (this.small ? 19 : 23) : this.small ? 13 : 15)
    const align = look.align ?? "left"
    surface.font = `${look.bold ? 600 : 400} ${size}px ${look.math ? MATH : TEXT}`
    surface.textAlign = align
    surface.textBaseline = "middle"
    const width = surface.measureText(words).width
    const before = align === "center" ? width / 2 : align === "right" ? width : 0
    const left = clamp(x, before + 8, this.width - 8 - (width - before))
    surface.lineWidth = 5
    surface.strokeStyle = look.ground ?? color.ground
    surface.strokeText(words, left, y)
    surface.fillStyle = fill
    surface.fillText(words, left, y)
  }

  label(words: string, at: Point, [dx, dy]: [number, number], fill: string, look: Look & TextLook = {}) {
    const [x, y] = this.project(at)
    this.over(look, () => this.write(words, x + dx, y + dy, fill, look))
  }

  /** A name joined to the thing it names by a thin line. */
  callout(words: string, at: Point, [dx, dy]: [number, number], look: Look = {}) {
    const [x, y] = this.project(at)
    const shrink = this.small ? 0.62 : 1
    const endX = x + dx * shrink
    const endY = y + dy * shrink
    const way = Math.sign(dx)
    this.over(look, (surface) => {
      surface.strokeStyle = color.ink
      surface.lineWidth = 1
      surface.beginPath()
      surface.moveTo(x, y)
      surface.lineTo(endX, endY)
      surface.lineTo(endX + way * 14, endY)
      surface.stroke()
      surface.beginPath()
      surface.arc(x, y, 2.6, 0, TAU)
      surface.fillStyle = color.ink
      surface.fill()
      this.write(words, endX + way * 19, endY, color.ink, { align: way < 0 ? "right" : "left" })
    })
  }

  /** A length marked as on a working drawing: a tick at each end, arrows, and its value in the middle. */
  dimension(from: Point, to: Point, words: string, offset: number, look: Look & TextLook = {}) {
    const a = this.project(from)
    const b = this.project(to)
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (length < 12) return
    const nx = (-(b[1] - a[1]) / length) * offset
    const ny = ((b[0] - a[0]) / length) * offset
    this.over(look, (surface) => {
      surface.strokeStyle = color.ink
      surface.lineWidth = 1
      for (const [x, y] of [a, b]) {
        surface.beginPath()
        surface.moveTo(x + nx * 0.15, y + ny * 0.15)
        surface.lineTo(x + nx * 1.25, y + ny * 1.25)
        surface.stroke()
      }
      const start = [a[0] + nx, a[1] + ny]
      const end = [b[0] + nx, b[1] + ny]
      const middle = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
      this.#arrow(middle, start, color.ink, 1.4)
      this.#arrow(middle, end, color.ink, 1.4)
      this.write(words, middle[0], middle[1], color.ink, { ...look, align: "center" })
    })
  }
}
