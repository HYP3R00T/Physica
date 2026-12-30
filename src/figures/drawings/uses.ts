// Drawings for the theorems about derivatives and for what derivatives are used for.
import { axes, curve, line, plane, slope } from "./curves.ts"
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

const { PI, cbrt, exp, sin, sqrt } = Math

const flatTop = () => {
  const at = plane(24, 140, 220, 440)
  const f = (x: number) => x * (1 - x)
  return panel(
    270,
    166,
    axes(at, 1.08, 0.29),
    path(curve(at, f, 0, 1), "strong"),
    path(slope(at, 0.5, 0.25, 0, 0.24), "red"),
    dot(...at(0.5, 0.25)),
    dot(...at(0, 0)),
    dot(...at(1, 0)),
    word("time", 254, 162, "i q end"),
  )
}

const sameSlope = () => {
  const at = plane(76, 290, 540, 250)
  const f = (x: number) => x - 0.13 * sin(2 * PI * x)
  return panel(
    660,
    330,
    axes(at, 1.06, 1.08),
    path(line(at(0, 0), at(1, 1)), "blue"),
    path(curve(at, f, 0, 1), "strong"),
    [0.25, 0.75].map((c) => path(slope(at, c, f(c), 1, 0.16), "red") + dot(...at(c, f(c)))),
    dot(...at(0, 0)),
    dot(...at(1, 1)),
    word("distance", 90, 30, "i q"),
    word("time", 646, 318, "i q end"),
  )
}

/** The path (t², t³). Its chord from 0 to 1 is parallel to it at t = 2/3. */
const pathChord = () => {
  const at = plane(24, 180, 210, 160)
  const c = 2 / 3
  return panel(
    270,
    200,
    path(line(at(0, 0), at(1, 1)), "blue"),
    path(through(range(0, 40).map((i) => at((i / 40) ** 2, (i / 40) ** 3))), "strong"),
    path(slope(at, c * c, c ** 3, (3 * c) / 2, 0.24), "red"),
    [0, c, 1].map((t) => dot(...at(t * t, t ** 3))),
  )
}

const dose = () => {
  const at = plane(76, 280, 88, 600)
  const f = (t: number) => t * exp(-t)
  return panel(
    660,
    345,
    axes(at, 6.4, 0.42),
    range(1, 6).map((t) => path(`M${at(t, 0).join(" ")}v6`) + word(String(t), at(t, 0)[0], 306, "mid q")),
    path(curve(at, f, 0, 6.3, 120), "strong"),
    path(slope(at, 1, f(1), 0, 0.5), "red"),
    dot(...at(1, f(1))),
    path(slope(at, 2, f(2), -exp(-2), 0.6), "blue"),
    dot(...at(2, f(2))),
    word("highest", at(1.6, 0)[0], at(0, f(1))[1] + 4, "r"),
    word("starts to level out", at(2.7, 0)[0], at(0, f(2))[1] + 6, "b"),
    word("hours", 640, 341, "i q end"),
  )
}

const leaning = () => {
  const at = plane(24, 200, 54, 42)
  return panel(
    270,
    220,
    axes(at, 4.4, 4.6),
    path(line(at(0, 0), at(4.3, 4.3)), "blue dash"),
    path(
      curve(at, (x) => x + 1 / x, 0.23, 4.1, 120),
      "strong",
    ),
    dot(...at(1, 2)),
  )
}

/** The metal of a can that holds 330 cm³, against its radius in cm. */
const metal = (r: number) => 2 * PI * r * r + 660 / r
const canMetal = () => {
  const at = plane(86, 290, 66, 0.52)
  const best = cbrt(330 / 2 / PI)
  return panel(
    660,
    355,
    axes(at, 8.4, 505),
    [2, 4, 6, 8].map((r) => path(`M${at(r, 0).join(" ")}v6`) + word(String(r), at(r, 0)[0], 316, "mid q")),
    [200, 400].map((s) => path(`M86 ${at(0, s)[1]}h-6`) + word(String(s), 74, at(0, s)[1] + 6, "end q")),
    path(curve(at, metal, 1.45, 8.1, 120), "strong"),
    dot(...at(best, metal(best)), 6, "fill-red"),
    dot(...at(3.3, metal(3.3)), 5.5, "blue"),
    word("a slimmer can", at(3.3, 0)[0] - 2, at(0, 264)[1] + 34, "b end"),
    word("least metal", at(best, 0)[0] + 2, at(0, 264)[1] + 34, "r"),
    word("metal, cm²", 200, 30, "i q"),
    word("radius, cm", 640, 351, "i q end"),
  )
}

const ladder = () => {
  const at = plane(50, 196, 40, 40)
  return panel(
    270,
    222,
    path(line(at(0, 4.7), at(0, 0), at(5.2, 0))),
    path(line(at(0, 4), at(3, 0)), "strong"),
    arrow(at(0.22, 4), at(0.22, 2.9), "red"),
    arrow(at(3, 0.22), at(4.4, 0.22), "blue"),
    word("5 m", at(1.6, 0)[0] + 8, at(0, 2.1)[1]),
    word("y", at(0, 0)[0] - 12, at(0, 2)[1], "i end"),
    word("x", at(1.5, 0)[0], 216, "i mid"),
  )
}

const nearTangent = () => {
  const at = plane(70, 280, 58, 68)
  const touch = (x: number) => 2 + (x - 4) / 4
  return panel(
    660,
    345,
    axes(at, 9.9, 3.6),
    [4, 9].map((x) => path(`M${at(x, 0).join(" ")}v6`) + word(String(x), at(x, 0)[0], 306, "mid q")),
    path(line(at(0, touch(0)), at(9.7, touch(9.7))), "red"),
    path(curve(at, sqrt, 0, 9.7, 200), "strong"),
    path(line(at(9, 0), at(9, touch(9))), "faint dash"),
    dot(...at(4, 2)),
    dot(...at(9, 3)),
    dot(...at(9, touch(9)), 4.5, "fill-red"),
    word("3.25", at(9, 0)[0] - 8, at(0, 3.25)[1] - 12, "r end"),
    word("3", at(9, 0)[0] + 12, at(0, 3)[1] + 26),
    word("√x", at(1.2, 0)[0], at(0, 0.7)[1], ""),
  )
}

const newtonSteps = () => {
  const start = 0.5
  const place = plane(60, 190, 960, 150)
  const at = (x: number, y: number) => place(x - start, y)
  const f = (x: number) => x ** 3 + x - 1
  const next = (x: number) => x - f(x) / (3 * x * x + 1)
  const [a, b] = [1, next(1)]
  const c = next(b)
  return panel(
    660,
    280,
    path(line(at(0.5, 0), at(1.1, 0))),
    path(curve(at, f, 0.5, 1.05), "strong"),
    path(line(at(a, 0), at(a, f(a))) + line(at(b, 0), at(b, f(b))), "faint dash"),
    path(line(at(a, f(a)), at(b, 0)) + line(at(b, f(b)), at(c, 0)), "red"),
    [a, b].map((x) => dot(...at(x, f(x)))),
    [a, b, c].map((x) => dot(...at(x, 0), 4.5, "fill-red")),
    [
      [a, "x₁", 0],
      [b, "x₂", 6],
      [c, "x₃", 8],
    ].map(([x, name, shift]) => word(String(name), at(Number(x), 0)[0] + Number(shift), 222, "i mid")),
  )
}

export const uses: Record<string, Drawing> = {
  "flat-top": {
    description: "An arch that starts and ends at the same height. A level line touches it at the top.",
    panels: [flatTop()],
  },
  "same-slope": {
    description:
      "A curve of distance against time, and the straight line between its ends. At two places, short lines that touch the curve are parallel to that straight line.",
    panels: [sameSlope()],
  },
  "path-chord": {
    description:
      "A curved path and the straight line between its ends. At one place, a short line that touches the path is parallel to the straight one.",
    panels: [pathChord()],
  },
  dose: {
    description:
      "The amount of a medicine in the blood against time in hours. It rises steeply, is highest after 1 hour, falls fastest at 2 hours, and then levels out towards zero.",
    panels: [dose()],
  },
  leaning: {
    description:
      "A curve that comes down beside the vertical axis, turns at (1, 2), and then climbs ever closer to a slanting dashed line.",
    panels: [leaning()],
  },
  "can-metal": {
    description:
      "The metal needed for a can of 330 millilitres against its radius. The curve falls, is lowest at a radius of 3.7 centimetres, and rises again. A slimmer can, with a radius of 3.3 centimetres, lies almost at the lowest point.",
    panels: [canMetal()],
  },
  ladder: {
    description:
      "A ladder of 5 metres leans on a wall. An arrow at its foot points away from the wall and an arrow at its top points down. The foot is x from the wall and the top is y above the floor.",
    panels: [ladder()],
  },
  "near-tangent": {
    description:
      "The curve of the square root of x and the straight line that touches it at 4. Near 4 the two can't be told apart. At 9 the curve is at 3 and the line at 3.25.",
    panels: [nearTangent()],
  },
  "newton-steps": {
    description:
      "A rising curve that crosses a level axis. From the point above x₁ a straight line touching the curve leads down to x₂ on the axis. The same step from x₂ leads to x₃, already very near the crossing.",
    panels: [newtonSteps()],
  },
}
