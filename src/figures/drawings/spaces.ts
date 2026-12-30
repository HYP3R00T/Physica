// Drawings for what integrals are used for: areas, volumes, lengths, forces and chances.
import { axes, curve, line, plane } from "./curves.ts"
import { type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { under } from "./sums.ts"

const { PI, cos, exp, sin, sqrt } = Math

const between = () => {
  const at = plane(300, 262, 100, 54)
  const low = (x: number) => x * x
  const back = through(range(0, 60).map((i) => at(2 - i / 20, low(2 - i / 20)))).replace("M", "L")
  return panel(
    660,
    300,
    path(`${line(at(-1, 1), at(2, 4))}${back}Z`, "wash"),
    path(line(at(-1.8, 0), at(2.6, 0)) + line(at(0, -0.2), at(0, 4.5)), "faint"),
    path(line(at(-1.7, 0.3), at(2.3, 4.3)), "blue"),
    path(curve(at, low, -1.75, 2.1), "strong"),
    path(line(at(0.8, 0.64), at(0.8, 2.8)), "red"),
    dot(...at(-1, 1)),
    dot(...at(2, 4)),
    word("y = x + 2", at(-0.12, 0)[0], at(0, 2.75)[1], "i b end"),
    word("y = x²", at(1.5, 0)[0] + 12, at(0, 1.7)[1], "i"),
    word("−1", at(-1, 0)[0], 286, "mid q"),
    word("2", at(2, 0)[0], 286, "mid q"),
  )
}

/** A round bowl with a radius of 10 cm, filled to a depth of 5 cm. */
const bowl = () => {
  const [x, y, r] = [330, 40, 200]
  const rim = (depth: number) => r * sqrt(1 - (1 - depth / 10) ** 2)
  const at = (depth: number, side: number): [number, number] => [x + side * rim(depth), y + r - depth * 20]
  const wall = (from: number) => {
    const angle = Math.acos(1 - from / 10)
    return through(
      range(0, 60).map((i) => {
        const a = -angle + (2 * angle * i) / 60
        return [x + r * sin(a), y + r * cos(a)]
      }),
    )
  }
  const slice = 3
  const [left, right] = [at(slice, -1), at(slice, 1)]
  const flat = rim(slice)
  return panel(
    660,
    270,
    path(`${wall(5)}Z`, "wash"),
    path(wall(10), "strong"),
    path(line(at(5, -1), at(5, 1))),
    path(`M${left.join(" ")}A${flat} 9 0 0 0 ${right.join(" ")}A${flat} 9 0 0 0 ${left.join(" ")}`, "red"),
    dot(x, y),
    path(line([x, y], right), "faint dash"),
    path(line([x, y], [x, right[1]]), "faint dash"),
    word("10", x + 92, y + 58),
    word("10 − y", x - 12, y + 66, "end"),
    word("one slice", right[0] + 26, right[1] + 8, "r"),
  )
}

const shortStep = () => {
  const at = plane(20, 180, 220, 150)
  const f = (x: number) => 0.12 + 0.85 * x ** 1.5
  const [a, b] = [0.42, 0.82]
  return panel(
    270,
    206,
    path(curve(at, f, 0.02, 1.02), "strong"),
    path(line(at(a, f(a)), at(b, f(a)), at(b, f(b)))),
    path(line(at(a, f(a)), at(b, f(b))), "red"),
    word("dx", at((a + b) / 2, 0)[0], at(0, f(a))[1] + 24, "i mid"),
    word("dy", at(b, 0)[0] + 10, at(0, (f(a) + f(b)) / 2)[1] + 6, "i"),
    word("ds", at(0.56, 0)[0], at(0, 0.62)[1], "i r end"),
  )
}

/** How far a sprinkler reaches in each direction, in metres, with the wind blowing to the right. */
const reach = (angle: number) => 4 + 2 * cos(angle)
const sprinkler = () => {
  const [x, y, m] = [290, 156, 27]
  const at = (angle: number): [number, number] => [x + m * reach(angle) * cos(angle), y - m * reach(angle) * sin(angle)]
  const [a, b] = [0.62, 0.84]
  const edge = through(range(0, 20).map((i) => at(a + ((b - a) * i) / 20)))
  return panel(
    660,
    316,
    path(`${through(range(0, 120).map((i) => at((i * PI) / 60)))}Z`, "wash"),
    path(`${edge}L${x} ${y}Z`, "red"),
    path(`M${x} ${y}H540`, "faint"),
    path(`${through(range(0, 120).map((i) => at((i * PI) / 60)))}Z`, "strong"),
    dot(x, y),
    word("r", at(b)[0] - 60, at(b)[1] + 32, "i r end"),
    word("dθ", at(a)[0] + 12, at(a)[1] - 8, "i r"),
    word("θ", x + 52, y - 10, "i"),
    word("wind", 552, y + 6, "i q"),
  )
}

const dam = () => {
  const at = plane(40, 186, 180, 150)
  return panel(
    270,
    210,
    path(line(at(0, 1), at(1, 1), at(1, 0), at(0, 0), at(0, 1)), "wash"),
    path(line(at(0, 1.08), at(0, 0), at(1, 0), at(1, 1.08))),
    path(`${line(at(0, 0.38), at(1, 0.38), at(1, 0.3), at(0, 0.3))}Z`, "red"),
    path(line(at(0.5, 1), at(0.5, 0.4)), "dash"),
    word("h", at(0.5, 0)[0] + 10, at(0, 0.68)[1], "i"),
    word("dh", at(1, 0)[0] + 8, at(0, 0.31)[1], "i r"),
  )
}

const chances = () => {
  const at = plane(80, 260, 128, 215)
  const f = (t: number) => exp(-t)
  return panel(
    660,
    316,
    under(at, f, 1, 2),
    axes(at, 4.4, 1.08),
    path(curve(at, f, 0, 4.3), "strong"),
    [1, 2, 3, 4].map((t) => path(`M${at(t, 0).join(" ")}v6`) + word(String(t), at(t, 0)[0], 288, "mid q")),
    word("0.23", at(1.45, 0)[0], at(0, 0.08)[1], "mid"),
    word("chance per year", 94, 30, "i q"),
    word("years", 640, 312, "i q end"),
  )
}

export const spaces: Record<string, Drawing> = {
  "between-curves": {
    description:
      "The straight line y = x + 2 and the curve y = x squared. They meet at x = −1 and at x = 2, and the area between them is filled. One upright strip runs from the curve up to the line.",
    panels: [between()],
  },
  "bowl-slice": {
    description:
      "A round bowl seen from the side, filled to half its depth. One thin round slice of the water is marked. A right-angled triangle joins the centre of the rim to the slice: its longest side is 10, and its upright side is 10 − y.",
    panels: [bowl()],
  },
  "short-step": {
    description:
      "A piece of a curve with a small right-angled triangle on it. Its sides are dx across and dy up, and its longest side ds runs along the curve.",
    panels: [shortStep()],
  },
  sprinkler: {
    description:
      "The ground that a sprinkler wets, seen from above. It reaches further to the right, with the wind. A thin wedge from the sprinkler to the edge has the length r and the small angle dθ.",
    panels: [sprinkler()],
  },
  "glass-wall": {
    description: "A glass wall with water behind it. A thin level strip dh lies at the depth h below the surface.",
    panels: [dam()],
  },
  chances: {
    description:
      "A curve that starts at 1 and falls towards zero over the years. The area under it between 1 and 2 years is filled and is 0.23.",
    panels: [chances()],
  },
}
