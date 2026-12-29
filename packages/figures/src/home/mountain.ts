// Newton's mountain: throw a ball fast enough and it never comes down.
import { clamp, color, dot, isStill, line, type Plate, type Say, type Spot, type Surface, TAU } from "./plate.ts"
import { CIRCLE, distance, reach, sweep, type Throw, TOP, throwAt } from "./throw.ts"

/** The hardest throw, a little more than a circle needs. */
const MOST = 1.06
/** Under this, the ball just drops. */
const DROP = 0.003
/** How far the reader pulls for the speed of a circle, in Earth radii on the screen. */
const PULL = 0.8
const PACE = 1.9

const MOUNTAIN: Spot[] = [
  [-0.13, -0.99],
  [-0.085, -1.05],
  [-0.06, -1.07],
  [-0.028, -1.135],
  [0, -1.158],
  [0.03, -1.125],
  [0.055, -1.075],
  [0.09, -1.045],
  [0.13, -0.99],
]

/** A globe as an engraver cuts it: lines side by side that swell in the shadow and stop in the light. */
function engrave(radius: number) {
  const sharp = Math.min(3, (devicePixelRatio || 1) * 1.5)
  const size = Math.ceil(radius * 2 + 6)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size * sharp
  const surface = canvas.getContext("2d")
  if (!surface) return { canvas, size }
  surface.scale(sharp, sharp)
  surface.translate(size / 2, size / 2)
  surface.strokeStyle = color.ink

  const light = [-0.52, -0.62, 0.59]
  const gap = Math.max(3.1, radius / 62)
  const count = Math.round((radius * Math.PI) / gap)
  const [ct, st, cr, sr] = [Math.cos(0.95), Math.sin(0.95), Math.cos(-0.5), Math.sin(-0.5)]
  /** Tip the globe towards the reader, then turn it on the page. */
  const place = (x: number, y: number, z: number) => {
    const up = y * ct - z * st
    return [x * cr - up * sr, x * sr + up * cr, y * st + z * ct]
  }

  // Pieces of line of about the same width are drawn together, which is far quicker than one by one.
  const WIDTHS = 48
  const pieces: Spot[][] = Array.from({ length: WIDTHS }, () => [])
  for (let ring = 1; ring < count; ring += 1) {
    const a = (ring / count) * Math.PI
    const around = Math.max(24, Math.round(Math.sin(a) * radius * 0.9))
    let from: Spot | undefined
    for (let step = 0; step <= around; step += 1) {
      const b = (step / around) * TAU
      const [x, y, z] = place(Math.sin(a) * Math.cos(b), -Math.cos(a), Math.sin(a) * Math.sin(b))
      const to: Spot | undefined = z > 0 ? [x * radius, y * radius] : undefined
      if (from && to) {
        // Towards the edge of the globe the lines crowd together, so they have to be finer there.
        const [nx, ny] = place(Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b))
        const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
        const room = Math.abs(nx * dy - ny * dx) / (Math.hypot(dx, dy) || 1)
        const lit = x * light[0] + y * light[1] + z * light[2]
        const glow = lit < 0 ? 0.2 * Math.max(0, 1 - z * 2.6) : 0
        const shade = Math.max(0, clamp((0.72 - lit) / 1.25, 0, 1) ** 1.25 - glow)
        const width = 0.78 * shade * Math.min(1, room * 1.02)
        if (width * gap > 0.1) pieces[Math.min(WIDTHS - 1, Math.floor(width * WIDTHS))].push(from, to)
      }
      from = to
    }
  }
  for (const [index, spots] of pieces.entries()) {
    if (spots.length === 0) continue
    surface.lineWidth = ((index + 0.5) / WIDTHS) * gap
    surface.beginPath()
    for (let i = 0; i < spots.length; i += 2) {
      surface.moveTo(...spots[i])
      surface.lineTo(...spots[i + 1])
    }
    surface.stroke()
  }
  surface.lineWidth = 1.3
  surface.beginPath()
  surface.arc(0, 0, radius, 0, TAU)
  surface.stroke()
  return { canvas, size }
}

export function mountain(say: Say): Plate {
  let radius = 0
  let middle: Spot = [0, 0]
  let globe: ReturnType<typeof engrave> | undefined
  /** The share of a circle's speed, and which way. */
  let speed = 0
  let side = 1
  let held = false
  let tried = false
  let ball: { thrown: Throw; angle: number; fell: number; done: boolean } | undefined

  // Close to a circle, the reader means a circle.
  const push = () => (Math.abs(speed ** 2 - 1) < 0.02 ? 1 : speed ** 2)
  const examples = [0.1, 0.28, 0.48, 0.68, 0.84, 1].map(throwAt)

  const tell = () => {
    if (!tried) return say("Drag the ball sideways, then let go.")
    if (push() < DROP) return say("Let go with no push at all, and it drops straight down.")
    const { lands } = throwAt(push())
    const fast = `At ${(Math.sqrt(push()) * CIRCLE).toFixed(1)} km a second it`
    if (lands === undefined) return say(`${fast} never lands. It keeps falling round the Earth, and that is an orbit.`)
    say(`${fast} lands ${(Math.round(distance(lands) / 100) * 100).toLocaleString("en-GB")} km away.`)
  }
  tell()

  const at = ([x, y]: Spot, way = 1): Spot => [middle[0] + x * radius * way, middle[1] + y * radius]

  const drawMountain = (surface: Surface) => {
    const outline = MOUNTAIN.map((spot) => at(spot))
    surface.save()
    line(surface, outline, 1.3, color.ink)
    surface.fillStyle = color.ground
    surface.fill()
    surface.clip()
    for (let i = 0; i < 16; i += 1) {
      const x = 0.004 + i * 0.0085
      const low: Spot = [x - 0.016 + i * 0.001, -0.99 - 0.05 * ((i * 0.618) % 1)]
      line(surface, [at([x, -1.17]), at(low)], 0.9, color.ink)
    }
    surface.restore()
    line(surface, outline, 1.3, color.ink)
  }

  /** Move the ball on and say where it is. */
  const fly = (passed: number): Spot => {
    if (!ball) return [0, -TOP]
    const { thrown } = ball
    if (thrown.push < DROP) {
      ball.fell += passed
      if (ball.fell > 0.5) ball.done = true
      return [0, -TOP + (TOP - 1.158) * Math.min(1, ball.fell * 2)]
    }
    if (!ball.done) {
      for (let i = 0; i < 6; i += 1) ball.angle += (sweep(thrown.push, ball.angle) * passed * PACE) / 6
      const end = thrown.lands ?? 2 * TAU
      if (ball.angle >= end) {
        ball.angle = thrown.lands ?? 0
        ball.done = true
      }
    }
    const away = reach(thrown.push, ball.angle)
    return [away * Math.sin(ball.angle), -away * Math.cos(ball.angle)]
  }

  return {
    fit(width, height) {
      const next = Math.min(width * 0.335, height / 2.72)
      if (Math.abs(next - radius) > 0.5) {
        radius = next
        globe = engrave(radius)
      }
      middle = [width / 2, radius * 1.34 + 6]
    },
    hold() {
      held = tried = true
      speed = 0
      ball = undefined
      tell()
    },
    pull(across) {
      side = across < 0 ? -1 : 1
      speed = clamp(Math.abs(across) / (radius * PULL), 0, Math.sqrt(MOST))
      tell()
    },
    nudge(way) {
      tried = true
      ball = undefined
      const next = clamp(speed * side + way * 0.04, -Math.sqrt(MOST), Math.sqrt(MOST))
      side = next < 0 ? -1 : 1
      speed = Math.abs(next)
      tell()
    },
    release(kept) {
      held = false
      tried = kept
      if (!kept) speed = 0
      else {
        const thrown = throwAt(Math.max(push(), DROP / 2))
        ball = { thrown, angle: isStill() ? (thrown.lands ?? 0) : 0, fell: 0, done: isStill() }
      }
      tell()
    },
    draw(surface, passed) {
      for (const { path } of examples) {
        line(
          surface,
          path.map((spot) => at(spot, side)),
          0.9,
          color.pale,
        )
      }
      dot(surface, middle, radius, color.ground)
      if (globe) {
        const { canvas, size } = globe
        surface.drawImage(canvas, middle[0] - size / 2, middle[1] - size / 2, size, size)
      }
      drawMountain(surface)

      const top = at([0, -TOP])
      if (tried && push() > DROP) {
        const { path } = throwAt(push())
        line(
          surface,
          path.map((spot) => at(spot, side)),
          1.9,
          color.red,
        )
      }
      const arrow = (from: number, to: number, head: number, width: number, stroke: string) => {
        const tip: Spot = [top[0] + to, top[1]]
        const back = tip[0] - Math.sign(to) * head * 1.6
        line(surface, [[top[0] + from, top[1]], tip], width, stroke)
        line(surface, [[back, top[1] - head], tip, [back, top[1] + head]], width, stroke)
      }
      if (held && speed > 0.03) arrow(0, speed * radius * PULL * side, 5, 1.5, color.ink)
      if (!tried) for (const way of [-1, 1]) arrow(14 * way, 34 * way, 4, 1.2, color.pale)

      if (ball) dot(surface, at(fly(passed), side), 6, color.red)
      // The ball's place at the top stays marked, but not while another one passes through it.
      if (!ball?.done || ball.thrown.lands !== undefined) dot(surface, top, 6.5, ball ? color.ground : color.ink, 1.3)
      return ball !== undefined && !ball.done
    },
  }
}
