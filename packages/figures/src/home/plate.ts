// What the three figures on the home page share: ink on the page, a still drawing until the reader takes hold of it, and
// nothing drawn while nothing changes.
import { color } from "../kit/color.ts"

export { color }
export const TAU = Math.PI * 2
export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
export const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export type Surface = CanvasRenderingContext2D
export type Spot = [x: number, y: number]
/** Tells the reader what the figure shows now. */
export type Say = (words: string) => void

export type Plate = {
  /** The canvas has this size, in CSS pixels. */
  fit: (width: number, height: number) => void
  /** Draw it. `passed` is in seconds. Return true while something still moves. */
  draw: (surface: Surface, passed: number) => boolean
  /** The reader takes hold, pulls sideways by some pixels, and lets go. `kept` is false when the page took over. */
  hold: () => void
  pull: (across: number) => void
  release: (kept: boolean) => void
  /** An arrow key, one step up or down. */
  nudge: (way: 1 | -1) => void
}

const KEYS: Record<string, 1 | -1> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }

export function run(canvas: HTMLCanvasElement, plate: Plate) {
  const surface = canvas.getContext("2d")
  if (!surface) return
  let frame = 0
  let last = 0
  let held: { id: number; x: number } | undefined
  const tick = (now: number) => {
    frame = 0
    const passed = Math.min(0.034, (now - last) / 1000)
    last = now
    surface.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    if (plate.draw(surface, passed)) wake()
  }
  const wake = () => {
    if (frame === 0) frame = requestAnimationFrame(tick)
  }
  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    const ratio = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(clientWidth * ratio)
    canvas.height = Math.round(clientHeight * ratio)
    surface.setTransform(ratio, 0, 0, ratio, 0, 0)
    surface.lineCap = surface.lineJoin = "round"
    plate.fit(clientWidth, clientHeight)
    // Draw at once, so that a change of size never shows an empty canvas.
    last = performance.now()
    if (plate.draw(surface, 0)) wake()
  }).observe(canvas)

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button) return
    held = { id: event.pointerId, x: event.clientX }
    canvas.setPointerCapture(event.pointerId)
    plate.hold()
    wake()
  })
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== held?.id) return
    plate.pull(event.clientX - held.x)
    wake()
  })
  const drop = (event: PointerEvent) => {
    if (event.pointerId !== held?.id) return
    held = undefined
    plate.release(event.type === "pointerup")
    wake()
  }
  canvas.addEventListener("pointerup", drop)
  canvas.addEventListener("pointercancel", drop)
  canvas.addEventListener("keydown", (event) => {
    const way = KEYS[event.key]
    if (!way && event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    if (way) plate.nudge(way)
    else plate.release(true)
    wake()
  })
}

export function line(surface: Surface, spots: Spot[], width: number, stroke: string, closed = false) {
  surface.beginPath()
  for (const [index, [x, y]] of spots.entries()) {
    if (index) surface.lineTo(x, y)
    else surface.moveTo(x, y)
  }
  if (closed) surface.closePath()
  surface.lineWidth = width
  surface.strokeStyle = stroke
  surface.stroke()
}

export function dot(surface: Surface, [x, y]: Spot, radius: number, fill: string, edge = 0) {
  surface.beginPath()
  surface.arc(x, y, radius, 0, TAU)
  surface.fillStyle = fill
  surface.fill()
  if (!edge) return
  surface.lineWidth = edge
  surface.strokeStyle = color.ink
  surface.stroke()
}
