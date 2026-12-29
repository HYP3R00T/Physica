// Joins a lesson's page to its figures. The page works without it: this adds the live drawing, the reader's controls,
// and the step that is on screen.
import { Live } from "./kit/live.ts"
import type { About, Scene } from "./kit/types.ts"

// One line for each figure. Its code is fetched only on pages that use it, when the reader comes near it.
const load: Record<string, () => Promise<Scene>> = {
  pendulum: async () => (await import("./pendulum/scene.ts")).pendulum,
}

const all = <T extends HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T>(selector)]

type Words = About["views"][string]

class Figure {
  live?: Live
  /** The view the text asks for. Before the drawing code arrives, this is what it will open with. */
  view: string
  #scene?: Scene
  #step?: HTMLElement
  #element: HTMLElement
  #controls: HTMLInputElement[]
  #values: HTMLElement[]
  #parts: HTMLElement[]

  constructor(element: HTMLElement, scope: ParentNode) {
    this.#element = element
    this.view = element.dataset.view ?? ""
    // A control belongs to the figure it sits in, or else to the lesson's main figure.
    const mine = (item: HTMLElement) =>
      (item.closest("[data-figure]") ?? scope.querySelector("[data-stage]")) === element
    this.#controls = all<HTMLInputElement>(scope, "[data-control]").filter(mine)
    this.#values = all(scope, "[data-value]").filter(mine)
    this.#parts = all(scope, "[data-part]").filter(mine)
  }

  async open() {
    if (this.#scene) return
    const { figure = "" } = this.#element.dataset
    this.#scene = await load[figure]()
    const canvas = this.#element.querySelector("canvas")
    if (!canvas) return
    this.live = new Live(canvas, this.#scene, this.view)
    this.live.onchange = () => this.#print()
    this.#element.classList.add("is-live")
    this.#listen(this.live)
    this.#print()
  }

  show(step: HTMLElement) {
    this.#step?.classList.remove("is-here")
    step.classList.add("is-here")
    this.#step = step
    const { view = "", words } = step.dataset
    this.#element.dataset.words = words
    if (view === this.view) return
    this.#turn(view)
  }

  /** Change to another view, along with the title and description that go with it. */
  #turn(view: string, keepValues = false) {
    this.view = view
    const words: Record<string, Words> = JSON.parse(this.#element.dataset.words ?? "{}")
    const { title, note, description } = words[view]
    for (const [selector, text] of [
      ["[data-title]", title],
      ["[data-note]", note],
    ]) {
      const line = this.#element.querySelector(selector)
      if (line) line.textContent = text
    }
    this.#element.querySelector("canvas")?.setAttribute("aria-label", description)
    this.live?.setView(view, keepValues)
    this.#print()
  }

  #listen(live: Live) {
    this.#element.querySelector("[data-play]")?.addEventListener("click", () => live.toggle())
    this.#element.querySelector("[data-restart]")?.addEventListener("click", () => live.restart())
    for (const button of all(this.#element, "[data-side]")) {
      button.addEventListener("click", () => {
        const name = live.view.side === button.dataset.side ? undefined : live.view.other
        if (name) this.#turn(name, true)
        else live.face()
      })
    }
    for (const control of this.#controls) {
      const { control: name = "" } = control.dataset
      control.addEventListener("input", () => {
        if (control.type !== "radio" || control.checked) live.setValue(name, Number(control.value))
      })
    }
    for (const part of this.#parts) {
      const point = () => live.highlight(part.dataset.part)
      const leave = () => live.highlight()
      part.addEventListener("pointerenter", point)
      part.addEventListener("focus", point)
      part.addEventListener("pointerleave", leave)
      part.addEventListener("blur", leave)
    }
  }

  /** Bring the buttons and numbers on the page in line with the figure. */
  #print() {
    const { live } = this
    if (!live) return
    const play = this.#element.querySelector("[data-play]")
    if (play) play.textContent = live.waiting ? "Release" : live.running ? "Pause" : "Continue"
    this.#element.querySelector("[data-restart]")?.toggleAttribute("disabled", live.waiting)
    this.#element.querySelector("[data-sides]")?.toggleAttribute("hidden", !live.view.other)
    for (const button of all(this.#element, "[data-side]")) {
      button.setAttribute("aria-pressed", String(button.dataset.side === live.view.side))
    }
    for (const control of this.#controls) {
      const value = live.values[control.dataset.control ?? ""]
      if (control.type === "radio") control.checked = Number(control.value) === value
      else {
        control.value = String(value)
        const output = control.parentElement?.querySelector("output")
        if (output) output.textContent = `${value}${control.dataset.unit}`
      }
    }
    for (const place of this.#values) {
      place.textContent = this.#scene?.readouts?.[place.dataset.value ?? ""]?.(live.values) ?? ""
    }
  }
}

/** Start the figures of one lesson. Give it the element that holds the whole lesson. */
export function startLesson(root: HTMLElement) {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        near.unobserve(target)
        figures.get(target)?.open()
      }
    },
    { rootMargin: "400px" },
  )
  const figures = new Map<Element, Figure>()
  for (const element of all(root, "[data-figure]")) {
    figures.set(element, new Figure(element, root))
    near.observe(element)
  }

  // The step that crosses this line on the screen is the one the main figure shows. On a phone the figure covers the
  // top of the screen, so the line sits lower.
  const stage = root.querySelector("[data-stage]")
  const main = stage && figures.get(stage)
  if (!main) return
  root.classList.add("is-followed")
  const phone = matchMedia("(max-width: 860px)")
  let watch: IntersectionObserver | undefined
  const follow = () => {
    watch?.disconnect()
    const line = phone.matches ? 80 : 55
    watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) main.show(entry.target as HTMLElement)
      },
      { rootMargin: `-${line}% 0px -${99 - line}% 0px` },
    )
    for (const step of all(root, "[data-step]")) watch.observe(step)
  }
  phone.addEventListener("change", follow)
  follow()
}
