// Draws one moment of a figure as SVG while the site is built. Readers see it at once, before any script runs, and it
// is all they need if none ever does.
import { Pen, type Surface } from "./pen.ts"
import type { Scene, Values } from "./types.ts"

const round = (value: number) => Math.round(value * 10) / 10
const escaped = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

/** Writes SVG in place of canvas drawing. It has only what the pen uses. */
class SvgSurface {
  fillStyle: string | CanvasGradient | CanvasPattern = "#000"
  strokeStyle: string | CanvasGradient | CanvasPattern = "#000"
  lineWidth = 1
  lineCap: CanvasLineCap = "round"
  lineJoin: CanvasLineJoin = "round"
  globalAlpha = 1
  font = ""
  textAlign: CanvasTextAlign = "left"
  textBaseline: CanvasTextBaseline = "middle"
  parts: string[] = []
  gradients: string[] = []
  #path = ""
  #dash = ""
  #id: string

  constructor(id: string) {
    this.#id = id
  }

  clearRect() {}
  beginPath() {
    this.#path = ""
  }
  moveTo(x: number, y: number) {
    this.#path += `M${round(x)} ${round(y)}`
  }
  lineTo(x: number, y: number) {
    this.#path += `L${round(x)} ${round(y)}`
  }
  closePath() {
    this.#path += "Z"
  }
  arc(x: number, y: number, r: number) {
    const [a, b, d] = [round(x - r), round(y), round(r * 2)]
    this.#path += `M${a} ${b}a${round(r)} ${round(r)} 0 1 0 ${d} 0a${round(r)} ${round(r)} 0 1 0 ${-d} 0`
  }
  setLineDash(dash: Iterable<number>) {
    this.#dash = [...dash].join(" ")
  }
  #alpha() {
    return this.globalAlpha < 1 ? ` opacity="${round(this.globalAlpha * 100) / 100}"` : ""
  }
  fill() {
    this.parts.push(`<path d="${this.#path}" fill="${this.fillStyle}"${this.#alpha()}/>`)
  }
  stroke() {
    const dash = this.#dash ? ` stroke-dasharray="${this.#dash}"` : ""
    const look = `stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}"${dash}${this.#alpha()}`
    this.parts.push(`<path d="${this.#path}" fill="none" ${look}/>`)
  }
  fillRect(x: number, y: number, width: number, height: number) {
    this.beginPath()
    this.moveTo(x, y)
    this.lineTo(x + width, y)
    this.lineTo(x + width, y + height)
    this.lineTo(x, y + height)
    this.closePath()
    this.fill()
  }
  /** Close enough to keep words inside the picture: letters are about half as wide as they are tall. */
  measureText(text: string) {
    return { width: text.length * Number.parseFloat(this.font.split(" ")[1]) * 0.5 } as TextMetrics
  }
  strokeText(text: string, x: number, y: number) {
    this.#text(text, x, y, `fill="none" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}"`)
  }
  fillText(text: string, x: number, y: number) {
    this.#text(text, x, y, `fill="${this.fillStyle}"`)
  }
  #text(text: string, x: number, y: number, look: string) {
    const [, weight, size, family] = this.font.match(/^(\d+) (\d+)px (.*)$/) ?? []
    const anchor = { center: "middle", right: "end" }[this.textAlign as string] ?? "start"
    const font = `font-family="${escaped(family)}" font-size="${size}" font-weight="${weight}"`
    const place = `x="${round(x)}" y="${round(y)}" dy=".35em" text-anchor="${anchor}"`
    this.parts.push(`<text ${place} ${font} ${look}${this.#alpha()}>${escaped(text)}</text>`)
  }
  createRadialGradient(fx: number, fy: number, _: number, x: number, y: number, r: number) {
    const id = `${this.#id}-${this.gradients.length}`
    const stops: string[] = []
    const index = this.gradients.push("") - 1
    const place = `cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fx="${round(fx)}" fy="${round(fy)}"`
    return {
      addColorStop: (offset: number, color: string) => {
        stops.push(`<stop offset="${offset}" stop-color="${color}"/>`)
        this.gradients[index] =
          `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" ${place}>${stops.join("")}</radialGradient>`
      },
      toString: () => `url(#${id})`,
    } as unknown as CanvasGradient
  }
}

// The pen fits a scene to 1.25 times the height or to the width, whichever is tighter. A still of exactly that shape
// therefore covers the live figure at any size.
const WIDTH = 750
const HEIGHT = 600

export function still(scene: Scene, name: string, id: string, values: Values = {}): string {
  const view = scene.views[name]
  const surface = new SvgSurface(id)
  const pen = new Pen(surface as unknown as Surface)
  pen.begin(WIDTH, HEIGHT, view.camera)
  scene.draw(pen, {
    time: view.start ?? 0,
    values: { ...scene.values, ...view.set, ...values },
    camera: view.camera,
    shown: (layer) => view.show[layer] ?? 0,
  })
  pen.end()
  const gradients = surface.gradients.length ? `<defs>${surface.gradients.join("")}</defs>` : ""
  const lines = 'stroke-linecap="round" stroke-linejoin="round"'
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" ${lines}>${gradients}${surface.parts.join("")}</svg>`
}
