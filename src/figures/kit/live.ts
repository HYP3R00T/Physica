// Runs one figure on a page. It draws only while something moves and the reader can see it, and gives its memory back
// when it's far from the screen.
import { clamp, lerp, Pen } from "./pen.ts"
import type { Camera, Scene, Values, View } from "./types.ts"

const CAMERA = ["yaw", "pitch", "distance", "x", "y", "z", "depth"] as const
/** Stop after this long with no sign of the reader. The next movement or scroll starts it again. */
const IDLE = 60_000
const SIGNS = ["pointermove", "touchstart", "keydown", "scroll"] as const

export class Live {
  /** Called when something changes that buttons or numbers outside the canvas show. */
  onchange?: () => void
  view: View
  values: Values
  running = true
  #scene: Scene
  #canvas: HTMLCanvasElement
  #surface: CanvasRenderingContext2D
  #pen: Pen
  #camera: Camera
  #aim: Camera
  #layers: Record<string, number>
  #time = 0
  #frame = 0
  #last = 0
  #cost = 0
  #sign = performance.now()
  #visible = false
  #still = matchMedia("(prefers-reduced-motion: reduce)")
  #stop = new AbortController()
  #observers: { disconnect: () => void }[]

  constructor(canvas: HTMLCanvasElement, scene: Scene, view: string) {
    const surface = canvas.getContext("2d")
    if (!surface) throw new Error("This browser can't draw on a canvas")
    this.#canvas = canvas
    this.#surface = surface
    this.#scene = scene
    this.#pen = new Pen(surface)
    this.view = scene.views[view]
    this.values = { ...scene.values, ...this.view.set }
    this.#camera = { ...this.view.camera }
    this.#aim = { ...this.view.camera }
    this.#layers = { ...this.view.show }
    this.restart()

    const size = new ResizeObserver(() => this.#resize())
    const sight = new IntersectionObserver(([entry]) => {
      this.#visible = entry.isIntersecting
      if (this.#visible) this.#resize()
      else canvas.width = canvas.height = 0
    })
    size.observe(canvas)
    sight.observe(canvas)
    this.#observers = [size, sight]

    const { signal } = this.#stop
    const seen = () => {
      this.#sign = performance.now()
      this.wake()
    }
    for (const sign of SIGNS) document.addEventListener(sign, seen, { passive: true, signal })
    document.fonts.addEventListener("loadingdone", () => this.#draw(), { signal })
    this.#turnable(signal)
  }

  setView(name: string, keepValues = false) {
    const view = this.#scene.views[name]
    if (view === this.view) return
    // Two sides of one thing share a clock, so that the reader sees the same swing from elsewhere.
    const sameThing = this.view.other === name
    this.view = view
    this.#aim = { ...view.camera }
    if (!keepValues) this.values = { ...this.values, ...view.set }
    if (sameThing) this.wake()
    else this.restart()
  }

  /** Turn back to where the view started, after the reader has dragged it. */
  face() {
    this.#aim = { ...this.view.camera }
    this.wake()
  }

  setValue(name: string, value: number) {
    this.values[name] = value
    this.restart()
  }

  /** A number worked out from the values, ready to print. */
  read(name: string) {
    return this.#scene.readouts?.[name]?.(this.values)
  }

  highlight(part?: string) {
    this.#pen.highlight = part
    this.wake()
  }

  restart() {
    this.#time = this.view.start ?? 0
    this.running = !this.view.held && !this.#still.matches
    this.#changed()
  }

  toggle() {
    this.running = !this.running
    this.#changed()
  }

  /** True while a held view waits for the reader to let go. */
  get waiting() {
    return !this.running && this.view.held === true && this.#time === 0
  }

  destroy() {
    cancelAnimationFrame(this.#frame)
    this.#stop.abort()
    for (const observer of this.#observers) observer.disconnect()
  }

  wake() {
    if (this.#frame || !this.#visible) return
    this.#last = 0
    this.#frame = requestAnimationFrame(this.#tick)
  }

  #changed() {
    this.onchange?.()
    this.wake()
  }

  #tick = (now: number) => {
    this.#frame = 0
    // At most 60 pictures a second, or 30 where drawing one is slow.
    if (this.#last && now - this.#last < (this.#cost > 5 ? 30 : 14)) {
      this.#frame = requestAnimationFrame(this.#tick)
      return
    }
    const passed = this.#last ? Math.min(0.06, (now - this.#last) / 1000) : 0.016
    this.#last = now
    if (this.running) {
      this.#time += passed
      const { loop, start = 0 } = this.view
      if (loop && this.#time > start + loop) this.#time = start
    }

    let moving = false
    const ease = (from: number, to: number, speed: number) => {
      if (Math.abs(to - from) < 0.002) return to
      moving = true
      return this.#still.matches ? to : lerp(from, to, 1 - Math.exp(-passed * speed))
    }
    for (const key of CAMERA) this.#camera[key] = ease(this.#camera[key], this.#aim[key], 3.4)
    for (const layer of new Set([...Object.keys(this.#layers), ...Object.keys(this.view.show)])) {
      this.#layers[layer] = ease(this.#layers[layer] ?? 0, this.view.show[layer] ?? 0, 6)
    }

    const before = performance.now()
    this.#draw()
    this.#cost = lerp(this.#cost, performance.now() - before, 0.1)
    if (this.#visible && (moving || (this.running && now - this.#sign < IDLE))) {
      this.#frame = requestAnimationFrame(this.#tick)
    }
  }

  #resize() {
    if (!this.#visible) return
    const canvas = this.#canvas
    const ratio = Math.min(2, devicePixelRatio || 1)
    const width = Math.round(canvas.clientWidth * ratio)
    const height = Math.round(canvas.clientHeight * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      this.#surface.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    this.#draw()
    this.wake()
  }

  #draw() {
    const { clientWidth, clientHeight, width } = this.#canvas
    if (!width) return
    this.#pen.begin(clientWidth, clientHeight, this.#camera)
    this.#scene.draw(this.#pen, {
      time: this.#time,
      values: this.values,
      camera: this.#camera,
      shown: (layer) => this.#layers[layer] ?? 0,
    })
    this.#pen.end()
  }

  /** Drag, or use the arrow keys, to walk around the figure. */
  #turnable(signal: AbortSignal) {
    const canvas = this.#canvas
    const turn = (yaw: number, pitch: number) => {
      this.#aim.yaw += yaw
      this.#aim.pitch = clamp(this.#aim.pitch + pitch, 2, 90)
      this.#aim.depth = 1
      this.wake()
    }
    let from: [number, number] | undefined
    const drop = () => {
      from = undefined
      canvas.classList.remove("is-held")
    }
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        from = [event.clientX, event.clientY]
        canvas.setPointerCapture(event.pointerId)
        canvas.classList.add("is-held")
      },
      { signal },
    )
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (!from) return
        turn((from[0] - event.clientX) * 0.4, (event.clientY - from[1]) * 0.35)
        from = [event.clientX, event.clientY]
      },
      { signal },
    )
    canvas.addEventListener("pointerup", drop, { signal })
    canvas.addEventListener("pointercancel", drop, { signal })
    const keys: Record<string, [number, number]> = {
      ArrowLeft: [8, 0],
      ArrowRight: [-8, 0],
      ArrowUp: [0, 8],
      ArrowDown: [0, -8],
    }
    canvas.addEventListener(
      "keydown",
      (event) => {
        const move = keys[event.key]
        if (!move) return
        event.preventDefault()
        turn(...move)
      },
      { signal },
    )
  }
}
