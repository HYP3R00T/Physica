// Draws flat figures in ink: lines, arrows, graphs and words, placed in the pixels of the space there is.
import { color } from "./color.ts"
import type { Surface } from "./pen.ts"

export { color }

export type At = [x: number, y: number]
type Words = {
  color?: string
  size?: number
  align?: CanvasTextAlign
  italic?: boolean
  bold?: boolean
  plain?: boolean
}
export type Axes = { x: number; right: number; top: number; base: number }

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value))
export const lerp = (from: number, to: number, k: number) => from + (to - from) * k
/** A number as it is printed, with a true minus sign and never a minus nought. */
export const fixed = (value: number, places = 1) => {
  const text = value.toFixed(places)
  return (Number(text) === 0 ? text.replace("-", "") : text).replace("-", "\u2212")
}
const RAISED: Record<string, string> = {
  "-": "⁻",
  ...Object.fromEntries([..."⁰¹²³⁴⁵⁶⁷⁸⁹"].map((sign, i) => [i, sign])),
}
export const raised = (power: number | string) => [...String(power)].map((sign) => RAISED[sign] ?? sign).join("")

export class Sheet {
  width = 0
  height = 0
  /** The part a reader is pointing at in the text. The other parts fade. */
  highlight?: string
  #surface: Surface
  #alpha = 1

  constructor(surface: Surface) {
    this.#surface = surface
  }

  get small() {
    return this.width < 520
  }

  begin(width: number, height: number) {
    this.width = width
    this.height = height
    this.#alpha = 1
    const surface = this.#surface
    surface.globalAlpha = 1
    surface.clearRect(0, 0, width, height)
    surface.lineJoin = "round"
    surface.lineCap = "round"
  }

  /** Everything drawn inside shows this strongly. */
  layer(alpha: number, draw: () => void) {
    if (alpha < 0.005) return
    const before = this.#alpha
    this.#alpha = before * Math.min(1, alpha)
    this.#surface.globalAlpha = this.#alpha
    draw()
    this.#alpha = before
    this.#surface.globalAlpha = before
  }

  /** Something that `<Part>` can pick out. */
  part(name: string, draw: () => void) {
    this.layer(this.highlight && this.highlight !== name ? 0.16 : 1, draw)
  }

  #trace(points: At[]) {
    this.#surface.beginPath()
    for (const [i, [x, y]] of points.entries()) {
      if (i) this.#surface.lineTo(x, y)
      else this.#surface.moveTo(x, y)
    }
  }

  line(points: At[], stroke = color.ink, width = 1.3, dash: number[] = []) {
    if (points.length < 2) return
    const surface = this.#surface
    this.#trace(points)
    surface.strokeStyle = stroke
    surface.lineWidth = width
    surface.setLineDash(dash)
    surface.stroke()
    surface.setLineDash([])
  }

  shape(points: At[], fill?: string, edge?: string, width = 1.2) {
    const surface = this.#surface
    this.#trace(points)
    surface.closePath()
    if (fill) {
      surface.fillStyle = fill
      surface.fill()
    }
    if (edge) {
      surface.strokeStyle = edge
      surface.lineWidth = width
      surface.stroke()
    }
  }

  box(x: number, y: number, width: number, height: number, fill?: string, edge?: string, line = 1.2) {
    const corners: At[] = [
      [x, y],
      [x + width, y],
      [x + width, y + height],
      [x, y + height],
    ]
    this.shape(corners, fill, edge, line)
  }

  dot(x: number, y: number, radius: number, fill: string = color.ink) {
    const surface = this.#surface
    surface.beginPath()
    surface.arc(x, y, radius, 0, Math.PI * 2)
    surface.fillStyle = fill
    surface.fill()
  }

  ring(
    x: number,
    y: number,
    radius: number,
    edge: string = color.ink,
    fill: string | undefined = color.ground,
    width = 1.5,
  ) {
    if (fill) this.dot(x, y, radius, fill)
    const surface = this.#surface
    surface.beginPath()
    surface.arc(x, y, radius, 0, Math.PI * 2)
    surface.strokeStyle = edge
    surface.lineWidth = width
    surface.stroke()
  }

  arrow([x1, y1]: At, [x2, y2]: At, stroke = color.ink, width = 2.4) {
    const length = Math.hypot(x2 - x1, y2 - y1)
    if (length < 3) return
    const [u, v] = [(x2 - x1) / length, (y2 - y1) / length]
    const head = Math.min(5 + width * 3.6, length * 0.6)
    const neck: At = [x2 - u * head * 0.8, y2 - v * head * 0.8]
    this.line([[x1, y1], neck], stroke, width)
    const side = head * 0.4
    const [bx, by] = [x2 - u * head, y2 - v * head]
    this.shape(
      [
        [x2, y2],
        [bx - v * side, by + u * side],
        [bx + v * side, by - u * side],
      ],
      stroke,
    )
  }

  /** Words, kept inside the figure, with paper behind them so that lines don't cross them. */
  write(words: string, x: number, y: number, look: Words = {}) {
    const surface = this.#surface
    const size = Math.round(look.size ?? (this.small ? 14 : 16))
    const align = look.align ?? "center"
    surface.font = `${look.italic ? "italic " : ""}${look.bold ? 600 : 400} ${size}px Literata, Georgia, serif`
    surface.textAlign = align
    surface.textBaseline = "middle"
    const { width } = surface.measureText(words)
    const before = align === "center" ? width / 2 : align === "right" ? width : 0
    const left = clamp(x, before + 6, Math.max(before + 6, this.width - 6 - (width - before)))
    if (!look.plain) {
      surface.lineWidth = 5
      surface.strokeStyle = color.ground
      surface.strokeText(words, left, y)
    }
    surface.fillStyle = look.color ?? color.quiet
    surface.fillText(words, left, y)
  }

  /** The two lines of a graph, with what each one shows. */
  axes({ x, right, top, base }: Axes, across: string, up: string) {
    this.line(
      [
        [x, top],
        [x, base],
        [right, base],
      ],
      color.ink,
      1,
    )
    this.write(across, right, base + (this.small ? 36 : 44), { align: "right", italic: true })
    this.write(up, x - 2, top - 18, { align: "left", italic: true })
  }

  /** A mark on the line below a graph, or on the one beside it, with its number. */
  tick(words: string, at: number, { x, base }: Axes, side: "below" | "beside" = "below") {
    const size = this.small ? 13 : 15
    if (side === "below") {
      this.line(
        [
          [at, base],
          [at, base + 5],
        ],
        color.quiet,
        1,
      )
      this.write(words, at, base + 17, { size })
    } else {
      this.line(
        [
          [x - 5, at],
          [x, at],
        ],
        color.quiet,
        1,
      )
      this.write(words, x - 10, at, { size, align: "right" })
    }
  }
}
