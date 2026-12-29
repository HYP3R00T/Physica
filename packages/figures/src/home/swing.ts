// A pendulum one metre long, drawn at moments that are equally far apart.
import { angleAt, period } from "../pendulum/physics.ts"
import { clamp, color, dot, isStill, line, type Plate, type Say, type Spot } from "./plate.ts"

const LENGTH = 1
const LEAST = 0.09
const MOST = 1.05
const MOMENTS = 12
/** How many times it swings before it rests. */
const SWINGS = 3

export function swing(say: Say): Plate {
  let pulled = 0.6
  let before = 0
  let size = 1
  let pivot: Spot = [0, 0]
  /** Seconds since the reader let go. */
  let time: number | undefined

  const end = (angle: number): Spot => [pivot[0] + size * Math.sin(angle), pivot[1] + size * Math.cos(angle)]
  const tell = () => {
    const wide = Math.round((Math.abs(pulled) * 180) / Math.PI)
    say(`Pulled out to ${wide}°, there and back takes ${period(LENGTH, pulled).toFixed(2)} seconds.`)
  }
  say("Pull the ball out, then let go.")

  return {
    fit(width, height) {
      // Room for the widest swing on both sides.
      size = Math.min(height - 60, (width / 2 - 24) / Math.sin(MOST))
      pivot = [width / 2, 22]
    },
    hold() {
      before = pulled
      time = undefined
    },
    pull(across) {
      const way = before < 0 ? -1 : 1
      const angle = Math.asin(clamp(Math.sin(before) + across / size, -Math.sin(MOST), Math.sin(MOST)))
      pulled = clamp(angle * way, LEAST, MOST) * way
      tell()
    },
    nudge(way) {
      pulled = clamp(pulled + way * 0.04, LEAST, MOST)
      time = undefined
      tell()
    },
    release(kept) {
      if (kept && !isStill()) time = 0
      tell()
    },
    draw(surface, passed) {
      const whole = period(LENGTH, pulled)
      const angles = Array.from({ length: MOMENTS + 1 }, (_, i) => angleAt((whole / 2 / MOMENTS) * i, LENGTH, pulled))
      surface.beginPath()
      surface.arc(...pivot, size, Math.PI / 2 - Math.abs(pulled), Math.PI / 2 + Math.abs(pulled))
      surface.lineWidth = 0.9
      surface.strokeStyle = color.pale
      surface.stroke()
      for (const angle of angles) line(surface, [pivot, end(angle)], 0.8, color.pale)
      for (const angle of angles.slice(1)) dot(surface, end(angle), 9, color.ground, 1.1)

      if (time !== undefined) {
        time += passed
        if (time >= whole * SWINGS) time = undefined
      }
      const ball = end(time === undefined ? pulled : angleAt(time, LENGTH, pulled))
      line(surface, [pivot, ball], 1.6, color.ink)
      dot(surface, ball, 11, color.red)

      const [x, y] = pivot
      line(
        surface,
        [
          [x - 46, y],
          [x + 46, y],
        ],
        1.5,
        color.ink,
      )
      for (let i = -4; i < 5; i += 1) {
        const mark: Spot[] = [
          [x + i * 10, y],
          [x + i * 10 + 6, y - 9],
        ]
        line(surface, mark, 1.5, color.ink)
      }
      dot(surface, pivot, 2.6, color.ink)
      return time !== undefined
    },
  }
}
