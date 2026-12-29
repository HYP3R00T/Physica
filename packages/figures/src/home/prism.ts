// Newton's prism: one white ray goes in, and its colours come out side by side.
import { bend, meet, refractiveIndex, type Vector, WAVES } from "./light.ts"
import { clamp, color, line, type Plate, type Say } from "./plate.ts"

/** The angle at the top of the prism. */
const APEX = (50 * Math.PI) / 180
/** How far the reader can turn it, in radians. */
const MOST = 0.8

const GLASS = WAVES.map(refractiveIndex)
const COLOURS = WAVES.map((_, index) => `oklch(.58 .15 ${28 + (277 * index) / (WAVES.length - 1)})`)
const mix = (a: Vector, b: Vector, share: number): Vector => [
  a[0] + (b[0] - a[0]) * share,
  a[1] + (b[1] - a[1]) * share,
]
const degrees = ([x, y]: Vector) => (Math.atan2(y, x) * 180) / Math.PI

export function prism(say: Say): Plate {
  let width = 1
  let height = 1
  let size = 1
  let turn = 0
  let before = 0

  const corners = (angle: number): Vector[] => {
    const tall = size * 0.62
    const half = tall * Math.tan(APEX / 2)
    const [c, s] = [Math.cos(angle), Math.sin(angle)]
    const shape: Vector[] = [
      [0, -tall * 0.6],
      [half, tall * 0.4],
      [-half, tall * 0.4],
    ]
    return shape.map(([x, y]) => [width * 0.42 + x * c - y * s, height * 0.46 + x * s + y * c])
  }

  /** Follow every colour through. Gives nothing for a turn at which some of them stay inside or miss the screen. */
  const trace = (angle: number) => {
    const [top, right, left] = corners(angle)
    const start: Vector = [0, height * 0.62]
    const aim: Vector = [width * 0.42 - size * 0.11 - start[0], height * 0.46 - start[1]]
    const long = Math.hypot(...aim)
    const way: Vector = [aim[0] / long, aim[1] / long]
    const entry = meet(start, way, left, top)
    if (!entry) return undefined
    const screen = width * (width > 560 ? 0.93 : 0.96)
    const rays = []
    for (const glass of GLASS) {
      const inside = bend(way, entry.normal, 1 / glass)
      const exit = inside && meet(entry.spot, inside, top, right)
      const out = exit && bend(inside, exit.normal, glass)
      if (!out || out[0] < 0.25) return undefined
      const lands = exit.spot[1] + (out[1] * (screen - exit.spot[0])) / out[0]
      if (lands > height * 0.985 || lands < 4) return undefined
      rays.push({ exit: exit.spot, lands, bent: Math.abs(degrees(out) - degrees(way)) })
    }
    return { start, entry: entry.spot, rays, screen, corners: [top, right, left] }
  }

  const turnTo = (angle: number) => {
    const next = clamp(angle, -MOST, MOST)
    if (trace(next)) turn = next
    const rays = trace(turn)?.rays
    if (!rays) return
    const [red, violet] = [rays[0], rays[rays.length - 1]].map(({ bent }) => bent.toFixed(0))
    say(`Turned like this, red is bent by ${red}° and violet by ${violet}°.`)
  }

  return {
    fit(w, h) {
      width = w
      height = h
      size = Math.min(w * 0.62, h * 0.86)
      // Start where the colours are well apart.
      let widest = 0
      for (let angle = -MOST; angle <= MOST; angle += 0.005) {
        const rays = trace(angle)?.rays
        if (!rays) continue
        const spread = Math.min(h * 0.2, Math.abs(rays[rays.length - 1].lands - rays[0].lands))
        if (spread > widest) [widest, turn] = [spread, angle]
      }
      say("Drag to turn the prism.")
    },
    hold() {
      before = turn
    },
    pull: (across) => turnTo(before + across / (size * 1.1)),
    nudge: (way) => turnTo(turn + way * 0.02),
    release() {},
    draw(surface) {
      const traced = trace(turn)
      if (!traced) return false
      const { start, entry, rays, screen } = traced
      const [top, right, left] = traced.corners
      surface.globalAlpha = 0.34
      for (let i = 1; i < 24; i += 1) {
        const share = 1 - (1 - i / 24) ** 1.9
        line(surface, [mix(top, left, share), mix(top, right, share)], 0.7, color.ink)
      }
      surface.globalAlpha = 1
      line(surface, [top, right, left], 1.5, color.ink, true)
      line(surface, [start, entry], 2.4, color.ink)
      for (const [index, { exit, lands }] of rays.entries())
        line(surface, [entry, exit, [screen, lands]], 1.15, COLOURS[index])

      const places = rays.map(({ lands }) => lands)
      const [high, low] = [Math.min(...places), Math.max(...places)]
      const from: Vector = [screen + 5, Math.max(6, high - height * 0.16)]
      line(surface, [from, [screen + 5, Math.min(height - 6, low + height * 0.16)]], 1.5, color.ink)
      const thick = Math.max(2, ((low - high) / rays.length) * 1.25)
      for (const [index, y] of places.entries()) {
        const band: Vector[] = [
          [screen + 9, y],
          [screen + 15, y],
        ]
        line(surface, band, thick, COLOURS[index])
      }
      return false
    },
  }
}
