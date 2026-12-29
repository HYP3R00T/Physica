import { type At, color, lerp, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"
import { fitted, SPRING, squares } from "./readings.ts"

const BEST = fitted(SPRING)
const LEAST = squares(SPRING, BEST.slope, BEST.lift)

function draw(sheet: Sheet, { values, room, ease }: FlatFrame<unknown>) {
  const { width: W, height: H, small } = room
  const axes = { x: small ? 46 : 70, right: W - (small ? 16 : 200), top: H * 0.12, base: H - (small ? 58 : 70) }
  const across = (g: number) => lerp(axes.x, axes.right, g / 330)
  const up = (cm: number) => lerp(axes.base, axes.top, cm / 28)
  sheet.axes(axes, "mass, g", "length, cm")
  for (const g of [0, 100, 200, 300]) sheet.tick(String(g), across(g), axes)
  for (const cm of [0, 10, 20]) sheet.tick(String(cm), up(cm), axes, "beside")

  const [slope, lift] = [ease("slope", values.slope, 12), ease("lift", values.lift, 12)]
  const line = (g: number): At => [across(g), up(lift + slope * g)]
  sheet.line([line(0), line(330)], color.red, 2.4)
  for (const [g, cm] of SPRING) {
    sheet.line([[across(g), up(cm)], line(g)], color.blue, 3)
    sheet.dot(across(g), up(cm), small ? 4.5 : 5.5)
  }
}

export const data: FlatScene = {
  flat: true,
  values: { slope: 0.02, lift: 14 },
  views: { fit: {} },
  draw,
  readouts: {
    slope: ({ slope }) => `${slope.toFixed(3)} cm/g`,
    lift: ({ lift }) => `${lift.toFixed(1)} cm`,
    squares: ({ slope, lift }) => {
      const now = squares(SPRING, slope, lift)
      const close = now < LEAST * 1.6
      return `The squares add up to ${now.toFixed(now < 1 ? 2 : 1)} cm². ${close ? "It hardly gets better than this." : now < 1.5 ? "Very close." : "It can be a lot less."}`
    },
  },
  press: {
    best: ({ values }) => {
      values.slope = Number(BEST.slope.toFixed(3))
      values.lift = Number(BEST.lift.toFixed(1))
    },
  },
}
