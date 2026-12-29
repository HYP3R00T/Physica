// Dividers walked along a line, and the length they find with each size of step.
import { type At, type Axes, color, fixed, lerp, type Sheet } from "../kit/sheet.ts"
import type { FlatFrame, FlatScene } from "../kit/types.ts"
import { CM, DRAWN, LENGTH, walk } from "./stroke.ts"

const found = (step: number) => walk(DRAWN, step * CM).length / CM
const FOUND = Array.from({ length: 95 }, (_, i) => 0.3 + i * 0.05).map((step): [number, number] => [step, found(step)])
const LOW = 6

function draw(sheet: Sheet, { values, room, ease }: FlatFrame<unknown>) {
  const { width: W, height: H, small } = room
  // The line is on the left and its graph on the right, or one above the other where there is no room.
  const box = small ? { x: 24, y: 16, w: W - 48, h: H * 0.44 } : { x: 14, y: 30, w: W * 0.46, h: H - 60 }
  const k = Math.min(box.w / DRAWN.width, box.h / DRAWN.height)
  const at = ({ x, y }: { x: number; y: number }): At => [
    box.x + box.w / 2 + (x - DRAWN.middle[0]) * k,
    box.y + box.h / 2 + (y - DRAWN.middle[1]) * k,
  ]
  sheet.line(DRAWN.places.map(at), color.red, 2.6)
  const { feet } = walk(DRAWN, values.step * CM)
  sheet.line(feet.map(at), color.ink, 1.5)
  for (const foot of feet) sheet.dot(...at(foot), values.step < 0.8 ? 2.4 : 3.6)

  const axes: Axes = small
    ? { x: 40, right: W - 16, top: H * 0.6, base: H - 52 }
    : { x: W * 0.6, right: W - 24, top: H * 0.16, base: H - 72 }
  const across = (step: number) => lerp(axes.x, axes.right, step / 5.2)
  const up = (length: number) => lerp(axes.base, axes.top, (length - LOW) / (LENGTH + 0.4 - LOW))
  sheet.axes(axes, "size of the step, cm", "length found, cm")
  for (const step of [1, 2, 3, 4, 5]) sheet.tick(String(step), across(step), axes)
  for (const length of [6, 8, 10]) sheet.tick(String(length), up(length), axes, "beside")
  sheet.line(
    FOUND.map(([step, length]) => [across(step), up(length)]),
    color.ink,
    1.4,
  )
  const step = ease("step", values.step, 14)
  sheet.dot(across(step), up(found(step)), 6, color.red)
}

export const line: FlatScene = {
  flat: true,
  values: { step: 3 },
  views: { walk: {} },
  draw,
  readouts: {
    walked: ({ step }) => {
      const { steps, rest } = walk(DRAWN, step * CM)
      const left = rest / CM
      const whole = `${steps} ${steps === 1 ? "step" : "steps"} of ${fixed(step)} cm`
      const total = Number(fixed(steps * step)) + Number(fixed(left))
      return left < 0.05
        ? `${whole}: ${fixed(steps * step)} cm.`
        : `${whole}, and ${fixed(left)} cm left over: ${fixed(total)} cm.`
    },
  },
}
