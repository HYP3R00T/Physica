// Runs one flat figure on a page. It draws only when something has changed and the reader can see it, and gives its
// memory back when it's far from the screen.
import { Sheet } from "./sheet.ts"
import type { FlatScene, Room, Spot, State, Values } from "./types.ts"

export class LiveFlat {
  /** Called when something changes that the page shows outside the canvas. */
  onchange?: () => void
  view: string
  values: Values
  #scene: FlatScene
  #canvas: HTMLCanvasElement
  #surface: CanvasRenderingContext2D
  #sheet: Sheet
  #memory: unknown
  #room: Room = { width: 0, height: 0, small: false }
  #eased: Record<string, number> = {}
  #runs: Record<string, { again: string | number; k: number }> = {}
  #frame = 0
  #last = 0
  #visible = false
  #done = new Set<string>()
  #calm = matchMedia("(prefers-reduced-motion: reduce)")

  constructor(canvas: HTMLCanvasElement, scene: FlatScene, view: string) {
    const surface = canvas.getContext("2d")
    if (!surface) throw new Error("This browser can't draw on a canvas")
    this.#canvas = canvas
    this.#surface = surface
    this.#scene = scene
    this.#sheet = new Sheet(surface)
    this.view = view
    this.values = { ...scene.values, ...scene.views[view].set }
    this.#measure()
    this.#memory = scene.memory?.(this.#room)

    new ResizeObserver(() => this.#resize()).observe(canvas)
    new IntersectionObserver(([entry]) => {
      this.#visible = entry.isIntersecting
      if (this.#visible) this.#resize()
      else canvas.width = canvas.height = 0
    }).observe(canvas)
    document.fonts.addEventListener("loadingdone", () => this.wake())
    if (scene.hand) this.#listen(scene.hand)
  }

  get state(): State<unknown> {
    return { values: this.values, memory: this.#memory, room: this.#room, view: this.view }
  }

  setView(name: string) {
    if (name === this.view) return
    this.view = name
    this.values = { ...this.values, ...this.#scene.views[name].set }
    this.#changed()
  }

  setValue(name: string, value: number) {
    this.values[name] = value
    this.#changed()
  }

  press(name: string) {
    this.#scene.press?.[name]?.(this.state, performance.now() / 1000)
    this.#changed()
  }

  highlight(part?: string) {
    this.#sheet.highlight = part
    this.wake()
  }

  read(name: string) {
    return this.#scene.readouts?.[name]?.(this.values, this.#memory, this.state)
  }

  /** What a reader has done once stays done. */
  task(name: string) {
    const task = this.#scene.tasks?.[name]?.(this.state)
    if (task?.done) this.#done.add(name)
    return { done: this.#done.has(name), says: task?.says ?? "" }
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
    const passed = this.#last ? Math.min(0.05, (now - this.#last) / 1000) : 0.016
    this.#last = now
    if (this.#draw(passed)) this.#frame = requestAnimationFrame(this.#tick)
  }

  /** Draws the figure `passed` seconds after the last time, and says whether it is still moving. */
  #draw(passed: number) {
    const { width, height } = this.#room
    if (!this.#canvas.width || !width) return false
    const calm = this.#calm.matches
    let moving = false
    let told = false
    const ease = (name: string, to: number, speed = 5, start = to) => {
      const from = this.#eased[name] ?? start
      const left = to - from
      const near = Math.abs(left) < Math.max(0.0015, Math.abs(to) * 0.0002)
      const value = calm || near ? to : from + left * (1 - Math.exp(-passed * speed))
      if (value !== to) moving = true
      this.#eased[name] = value
      return value
    }
    const run = (name: string, seconds: number, again: string | number) => {
      let run = this.#runs[name]
      if (run?.again !== again) this.#runs[name] = run = { again, k: 0 }
      else run.k = Math.min(1, run.k + passed / seconds)
      if (calm) run.k = 1
      if (run.k < 1) moving = true
      return run.k
    }
    this.#sheet.begin(width, height)
    this.#scene.draw(this.#sheet, {
      ...this.state,
      now: performance.now() / 1000,
      on: (...views) => ease(`on ${views}`, views.includes(this.view) ? 1 : 0, 6),
      ease,
      run,
      busy: () => {
        moving = true
      },
      tell: () => {
        told = true
      },
    })
    if (told) this.onchange?.()
    return moving
  }

  #measure() {
    const { clientWidth: width, clientHeight: height } = this.#canvas
    this.#room = { width, height, small: width < 520 }
  }

  #resize() {
    if (!this.#visible) return
    const { width, height } = this.#room
    this.#measure()
    const room = this.#room
    const ratio = Math.min(2, devicePixelRatio || 1)
    const wide = Math.round(room.width * ratio)
    const high = Math.round(room.height * ratio)
    if (this.#canvas.width !== wide || this.#canvas.height !== high) {
      this.#canvas.width = wide
      this.#canvas.height = high
      this.#surface.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    if (width !== room.width || height !== room.height) {
      this.#scene.resized?.(this.state)
      // Places on the canvas have moved, so nothing should drift from where it was.
      this.#eased = {}
      this.onchange?.()
    }
    if (this.#draw(0)) this.wake()
  }

  #listen(hand: NonNullable<FlatScene["hand"]>) {
    const canvas = this.#canvas
    let held: number | undefined
    const spot = (event: PointerEvent): Spot => {
      const box = canvas.getBoundingClientRect()
      return { x: event.clientX - box.left, y: event.clientY - box.top, time: event.timeStamp / 1000 }
    }
    canvas.addEventListener("pointerdown", (event) => {
      if (event.button || held !== undefined || !hand.down(spot(event), this.state)) return
      event.preventDefault()
      canvas.setPointerCapture(event.pointerId)
      held = event.pointerId
      this.#changed()
    })
    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerId !== held) return
      const all = event.getCoalescedEvents?.() ?? []
      for (const each of all.length ? all : [event]) hand.move?.(spot(each), this.state)
      this.#changed()
    })
    const lift = (event: PointerEvent) => {
      if (event.pointerId !== held) return
      held = undefined
      hand.up?.(spot(event), this.state)
      this.#changed()
    }
    canvas.addEventListener("pointerup", lift)
    canvas.addEventListener("pointercancel", lift)
  }
}
