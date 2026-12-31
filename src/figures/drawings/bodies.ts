// Drawings for the second half of "Momentum, forces and Newton's laws": the force models, free-body diagrams and connected bodies.
import { axes, line, plane } from "./curves.ts"
import { toward } from "./forces.ts"
import { arrow, box, type Drawing, dot, panel, path, range, word } from "./ink.ts"
import { ticks } from "./motion.ts"
import type { Place } from "./vectors.ts"

const { PI, cos, sin } = Math
const RIGHT = PI / 180

/** Short strokes under a floor or over a ceiling. */
const ground = (from: number, to: number, y: number, side = 1) =>
  path(`M${from} ${y}H${to}`) +
  path(
    range(from + 8, to - 4, 14)
      .map((x) => `M${x} ${y}l-8 ${8 * side}`)
      .join(""),
    "faint",
  )

/** A book of 19.6 N at rest: alone, pressed with 10 N, pulled up with 5 N. One newton is 4 long. */
const threeBooks = () => {
  const one = (x: number, up: number, hand: number, name: string) => {
    const [y, n] = [166, 4]
    return [
      ground(x - 80, x + 80, y),
      box(x - 48, y - 26, 96, 26, "wash"),
      arrow([x - 14, y - 13], [x - 14, y - 13 + 19.6 * n], ""),
      arrow([x + 14, y], [x + 14, y - up * n], "red"),
      hand > 0 ? arrow([x - 30, y - 26 - hand * n], [x - 30, y - 26], "blue") : "",
      hand < 0 ? arrow([x - 30, y - 26], [x - 30, y - 26 + hand * n], "blue") : "",
      hand ? word(String(Math.abs(hand)), x - 40, y - 26 - Math.abs(hand) * 2 + 4, "end b") : "",
      word("19.6", x - 24, y + 62, "end"),
      word(String(up), x + 24, y - up * n + 16, "r"),
      word(name, x, 284, "mid q"),
    ]
  }
  return panel(660, 296, one(110, 19.6, 0, "alone"), one(330, 29.6, 10, "pressed"), one(550, 14.6, -5, "pulled up"))
}

/** A block on a board at 30°, with its weight split along the board and into it. */
const onSlope = () => {
  const tilt = 30
  const foot: Place = [130, 282]
  const along = (s: number, out = 0): Place => [
    foot[0] + s * cos(tilt * RIGHT) - out * sin(tilt * RIGHT),
    foot[1] - s * sin(tilt * RIGHT) - out * cos(tilt * RIGHT),
  ]
  const c = along(250, 26)
  const w = 130
  return panel(
    660,
    330,
    path(`${line(foot, along(466), [along(466)[0], foot[1]])}Z`),
    path(`${line(along(205), along(295), along(295, 52), along(205, 52))}Z`, "wash"),
    path(`M${foot[0] + 62} ${foot[1]}A62 62 0 0 0 ${along(62).join(" ")}`, "faint"),
    word("θ", foot[0] + 76, foot[1] - 12, "i"),
    toward(c, -90, w),
    toward(c, 180 + tilt, w * sin(tilt * RIGHT), "blue dash"),
    toward(c, tilt - 90, w * cos(tilt * RIGHT), "blue dash"),
    toward(c, 90 + tilt, w * cos(tilt * RIGHT), "red"),
    dot(...c),
    word("N", along(250, 150)[0] - 16, along(250, 150)[1] + 8, "r i end"),
    word("mg", c[0] - 10, c[1] + w + 4, "i end"),
    word("mg cos θ", c[0] + 66, c[1] + 106, "b"),
    word("mg sin θ", c[0] - 72, c[1] + 26, "b end"),
  )
}

const cutRope = () => {
  const y = 74
  return panel(
    660,
    150,
    path(`M60 ${y}H270`, "faint dash"),
    path(`M330 ${y}H500`, "strong"),
    path(`M300 ${y - 38}V${y + 38}`, "dash"),
    arrow([330, y], [230, y], "red"),
    arrow([500, y], [600, y]),
    dot(330, y),
    dot(500, y),
    word("200 N, left half", 60, y - 24, "r"),
    word("200 N, team", 640, y - 24, "end"),
    word("cut", 300, y + 56, "mid q"),
  )
}

const movingPulley = () => {
  const [cx, cy, r] = [330, 170, 30]
  const top = 34
  return panel(
    660,
    388,
    ground(230, 330, top, -1),
    path(`M${cx - r} ${top}V${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}V${top + 34}`, "strong"),
    arrow([cx + r, top + 40], [cx + r, top - 18], "strong"),
    dot(cx, cy, r - 6, ""),
    dot(cx, cy, 3),
    path(`M${cx} ${cy}V246`),
    path(`M${cx - 26} 246h52l-8 44h-36Z`, "wash"),
    path(`M${cx - 60} 118H${cx + 60}V304H${cx - 60}Z`, "dash"),
    arrow([cx - r, 118], [cx - r, 66], "red"),
    arrow([cx + r, 118], [cx + r, 66], "red"),
    arrow([cx, 268], [cx, 372], "blue"),
    word("T", cx - r - 12, 92, "end r i"),
    word("T", cx + r + 12, 92, "r i"),
    word("mg", cx + 14, 368, "b i"),
    word("beam", 220, top + 6, "end q"),
    word("you pull", cx + r + 14, 36),
    word("system", cx + 72, 220, "q"),
  )
}

/** Friction on the wardrobe: it equals the push up to 294 N, then stays at 235 N. */
const frictionGraph = () => {
  const at = plane(110, 268, 1.12, 0.68)
  return panel(
    660,
    318,
    axes(at, 450, 340),
    path(line(at(0, 294), at(294, 294), at(294, 0)), "faint dash"),
    path(line(at(294, 294), at(294, 235)), "red dash"),
    path(line(at(0, 0), at(294, 294)), "red"),
    path(line(at(294, 235), at(430, 235)), "red"),
    [100, 200].map((push) => dot(...at(push, push))),
    dot(...at(320, 235)),
    word("294", at(0, 0)[0] - 12, at(0, 294)[1] + 6, "end"),
    word("235", at(0, 0)[0] - 12, at(0, 235)[1] + 6, "end"),
    path(line(at(-4, 235), at(4, 235))),
    ticks(at, [100, 200, 320]),
    word("at rest", at(175, 0)[0], at(0, 100)[1], ""),
    word("sliding", at(370, 0)[0], at(0, 180)[1] + 4, "mid"),
    word("push, N", at(450, 0)[0], at(0, 0)[1] + 26, "i q end"),
    word("friction, N", at(8, 0)[0], at(0, 340)[1] + 6, "i q"),
  )
}

/** Natural length, 4 cm longer and 4 cm shorter. One centimetre is 17 wide. */
const springs = () => {
  const row = (y: number, x: number, name: string) => {
    const [wall, rest] = [60, 264]
    const end = rest + x * 17
    const turns = 12
    const step = (end - wall - 24) / turns
    return [
      path(`M${wall} ${y - 28}V${y + 28}`, "strong"),
      path(
        `M${wall} ${y}h12${range(1, turns)
          .map((i) => `L${wall + 12 + (i - 0.5) * step} ${y + (i % 2 ? -13 : 13)}`)
          .join("")}L${end - 12} ${y}H${end}`,
      ),
      box(end, y - 20, 44, 40, "wash"),
      x
        ? arrow([end + 22, y - 32], [end + 22 - x * 22, y - 32], "red") + word(name, 640, y + 7, "end")
        : word(name, 640, y + 7, "end"),
    ]
  }
  return panel(
    660,
    282,
    path("M264 14V262", "faint dash"),
    row(54, 0, "relaxed, no force"),
    row(140, 4, "stretched, it pulls"),
    row(226, -4, "squeezed, it pushes"),
    word("x = 0", 264, 280, "mid q"),
  )
}

/** Forces of 100, 294, 244 and 40 N on the sledge, 0.42 to the newton. */
const sledge = () => {
  const n = 0.42
  const c: Place = [490, 150]
  return panel(
    660,
    300,
    ground(30, 300, 210),
    path("M70 204H190Q206 204 210 188"),
    path("M84 204V186M176 204V186M76 186H194", ""),
    dot(126, 128, 13, ""),
    path("M126 141V178L158 182M126 154L156 166"),
    path(`M194 186L${194 + 104 * cos(30 * RIGHT)} ${186 - 104 * sin(30 * RIGHT)}`, "strong"),
    path("M194 186H262", "faint dash"),
    word("30°", 256, 178, "q"),
    toward(c, 90, 244 * n),
    toward(c, -90, 294 * n),
    toward(c, 180, 40 * n),
    toward(c, 30, 100 * n, "red"),
    dot(...c, 5.5),
    word("N", c[0] - 12, c[1] - 84, "i end"),
    word("W", c[0] - 12, c[1] + 116, "i end"),
    word("f", c[0] - 28, c[1] + 6, "i end"),
    word("T", c[0] + 46, c[1] - 24, "i r"),
  )
}

/** A of 1 kg on B of 2 kg. One newton is 4 long. */
const twoBooks = () => {
  const n = 4
  const [ax, bx, y] = [320, 520, 160]
  return panel(
    660,
    276,
    ground(40, 200, 210),
    box(60, 178, 120, 32, "wash"),
    box(76, 152, 88, 26, "wash"),
    word("A", 120, 172, "mid"),
    word("B", 120, 201, "mid"),
    arrow([ax, y], [ax, y - 9.8 * n], "blue"),
    arrow([ax, y], [ax, y + 9.8 * n]),
    dot(ax, y, 5.5),
    word("by B, 9.8", ax + 12, y - 26, "b"),
    word("by Earth, 9.8", ax + 12, y + 40),
    word("on A", ax - 14, y + 7, "end"),
    arrow([bx, y], [bx, y - 29.4 * n * 0.98]),
    arrow([bx - 7, y], [bx - 7, y + 19.6 * n]),
    arrow([bx + 7, y], [bx + 7, y + 9.8 * n], "blue"),
    dot(bx, y, 5.5),
    word("by table, 29.4", bx - 10, y - 98, "end"),
    word("by A, 9.8", bx + 20, y + 34, "b"),
    word("by Earth, 19.6", bx + 6, y + 98, "mid"),
    word("on B", bx + 16, y - 4),
  )
}

/** Tensions of 23.5 N at 53° and 17.6 N at 37° hold 29.4 N. */
const lamp = () => {
  const c: Place = [190, 176]
  const free: Place = [510, 150]
  const n = 4.2
  const up = 130
  return panel(
    660,
    306,
    ground(40, 380, c[1] - up, -1),
    path(line([c[0] - up / Math.tan(53.13 * RIGHT), c[1] - up], c, [c[0] + up / Math.tan(36.87 * RIGHT), c[1] - up])),
    path(`M${c[0]} ${c[1]}v14m-26 34q0-34 26-34t26 34Z`, "wash"),
    path(`M${c[0] - 66} ${c[1]}H${c[0] + 80}`, "faint dash"),
    word("53°", c[0] - 44, c[1] - 12, "end q"),
    word("37°", c[0] + 66, c[1] - 12, "q"),
    toward(free, 180 - 53.13, 23.52 * n, "red"),
    toward(free, 36.87, 17.64 * n, "red"),
    toward(free, -90, 29.4 * n),
    dot(...free, 5.5),
    word("23.5 N", free[0] - 66, free[1] - 62, "r end"),
    word("17.6 N", free[0] + 60, free[1] - 56, "r"),
    word("29.4 N", free[0] + 14, free[1] + 112),
  )
}

/** 120 N at 30° on a crate of 196 N. Forces at 0.5 to the newton. */
const pushPull = () => {
  const n = 0.5
  const one = (x: number, up: 1 | -1, title: string) => {
    const [c, N, f] = [[x, 156] as Place, up > 0 ? 136 : 256, up > 0 ? 40.8 : 76.8]
    const [across, high] = [120 * n * cos(30 * RIGHT), 120 * n * sin(30 * RIGHT)]
    return [
      toward(c, 90, N * n),
      toward(c, -90, 196 * n),
      toward(c, 180, f * n, "blue"),
      up > 0 ? arrow(c, [c[0] + across, c[1] - high], "red") : arrow(c, [c[0] + across, c[1] + high], "red"),
      dot(...c, 5.5),
      word(`${N}`, c[0] + 12, c[1] - N * n + 16),
      word("196", c[0] - 12, c[1] + 94, "end"),
      word(`${f}`, c[0] - f * n - 10, c[1] + 6, "end b"),
      word("120", c[0] + across + 10, c[1] - up * high + (up > 0 ? 4 : 12), "r"),
      word(title, c[0], 292, "mid q"),
    ]
  }
  return panel(660, 304, one(180, 1, "pull"), one(480, -1, "push"))
}

/** A pulley at the corner of a table. Forces in the diagrams at 7 to the newton. */
const tableBucket = () => {
  const [edge, y, r] = [230, 110, 16]
  const n = 7
  const [block, pail]: Place[] = [
    [420, 130],
    [540, 130],
  ]
  return panel(
    660,
    262,
    path(`M30 ${y}H${edge}V240`),
    box(70, y - 44, 76, 44, "wash"),
    dot(edge + 4, y - 6, r, ""),
    path(`M146 ${y - 22}H${edge + 4}A${r} ${r} 0 0 1 ${edge + 4 + r} ${y - 6}V176`),
    path(`M${edge + 4} ${y - 6}L${edge - 8} ${y}`, "strong"),
    path(`M${edge + r - 16} 176h40l-6 34h-28Z`, "wash"),
    word("4.0 kg", 108, y - 54, "mid"),
    word("1.0 kg", edge + r + 34, 204),
    arrow(block, [block[0] + 7.84 * n, block[1]], "red"),
    toward(block, 90, 74, "faint"),
    toward(block, -90, 74, "faint"),
    dot(...block, 5.5),
    word("T", block[0] + 66, block[1] + 6, "r i"),
    word("block", block[0] - 14, block[1] + 6, "end"),
    toward(pail, 90, 7.84 * n, "red"),
    toward(pail, -90, 9.8 * n),
    dot(...pail, 5.5),
    word("T", pail[0] + 12, pail[1] - 42, "r i"),
    word("mg", pail[0] + 12, pail[1] + 66, "i"),
    word("bucket", pail[0] + 14, pail[1] + 8),
  )
}

/** Masses of 3 and 2 kg. The tension is 23.5 N. Forces at 3.4 to the newton. */
const atwood = () => {
  const [cx, cy, r] = [150, 76, 34]
  const n = 3.4
  const [one, two]: Place[] = [
    [380, 134],
    [524, 134],
  ]
  return panel(
    660,
    288,
    ground(90, 210, 22, -1),
    path(`M${cx} 22V${cy}`, "strong"),
    dot(cx, cy, r, ""),
    path(`M${cx - r} 200V${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}V160`),
    box(cx - r - 27, 200, 54, 48, "wash"),
    box(cx + r - 22, 160, 44, 40, "wash"),
    word("3.0 kg", cx - r, 274, "mid"),
    word("2.0 kg", cx + r + 2, 226, "mid"),
    [one, two].flatMap((c, i) => [
      toward(c, 90, 23.52 * n, "red"),
      toward(c, -90, (i ? 19.6 : 29.4) * n),
      dot(...c, 5.5),
      word("T = 23.5", c[0] + 12, c[1] - 56, "r"),
      word(i ? "19.6" : "29.4", c[0] + 12, c[1] + (i ? 56 : 86)),
      word(i ? "2.0 kg" : "3.0 kg", c[0] - 14, c[1] + 6, "end"),
    ]),
  )
}

const boxBoard = () => {
  const [bx, y] = [420, 0]
  return panel(
    660,
    262,
    path("M30 200H344"),
    box(50, 170, 190, 30, "wash"),
    box(80, 116, 60, 54, "wash"),
    arrow([240, 185], [324, 185]),
    word("F", 332, 191, "i"),
    word("1.0 kg", 110, 104, "mid"),
    word("3.0 kg", 145, 228, "mid"),
    box(bx, y + 40, 60, 54, "wash"),
    arrow([bx + 30, y + 94], [bx + 51, y + 94], "red"),
    word("f, by the board", bx - 12, y + 74, "r end"),
    box(bx - 40, y + 170, 170, 30, "wash"),
    arrow([bx + 30, y + 170], [bx + 9, y + 170], "red"),
    word("f, by the box", bx - 40, y + 156, "r"),
    arrow([bx + 130, y + 185], [bx + 214, y + 185]),
    word("F", bx + 196, y + 172, "i end"),
  )
}

export const bodies: Record<string, Drawing> = {
  "three-books": {
    description:
      "A book on a table, three times, with a weight of 19.6 newtons down. Alone, the table pushes up with 19.6. Pressed down with 10, the table pushes with 29.6. Pulled up with 5, the table pushes with 14.6.",
    panels: [threeBooks()],
  },
  "block-on-slope": {
    description:
      "A block on a board tilted by the angle θ. The weight mg points straight down. It is split into mg sin θ down along the board and mg cos θ into the board. The normal force N points straight out of the board and is as long as mg cos θ.",
    panels: [onSlope()],
  },
  "cut-rope": {
    description:
      "The right half of a cut rope. At its right end the team pulls to the right with 200 newtons. At the cut the left half of the rope pulls to the left with 200 newtons.",
    panels: [cutRope()],
  },
  "moving-pulley": {
    description:
      "A rope runs from a beam down round a pulley and up again to a hand. A bucket hangs on the pulley. A dashed line round pulley and bucket is crossed by both pieces of rope, each pulling up with T. The weight mg pulls down.",
    panels: [movingPulley()],
  },
  "friction-and-push": {
    description:
      "Friction against push. At rest the friction equals the push, a straight line up to 294 newtons. There it drops to 235 newtons and stays level while the wardrobe slides.",
    panels: [frictionGraph()],
  },
  "spring-three-ways": {
    description:
      "A spring fixed to a wall with a block at its free end. Relaxed, there is no force. Stretched, the force on the block points back towards the wall. Squeezed, it points away from the wall. In both cases it points to the place where the spring is relaxed.",
    panels: [springs()],
  },
  "sledge-free": {
    description:
      "Left, a child on a sledge, pulled by a rope that rises at 30 degrees. Right, a dot with four arrows: the normal force N up, the longer weight W down, the friction f backward, and the tension T forward and up at 30 degrees.",
    panels: [sledge()],
  },
  "two-books": {
    description:
      "Book A on book B on a table. On A: 9.8 newtons down by the Earth and 9.8 up by B. On B: 19.6 down by the Earth, 9.8 down by A, and 29.4 up by the table. The force on A by B and the force on B by A have the same colour.",
    panels: [twoBooks()],
  },
  "lamp-on-cords": {
    description:
      "A lamp hangs on two cords, at 53 degrees on the left and 37 degrees on the right. Its free-body diagram has 23.5 newtons along the left cord, 17.6 along the right cord and 29.4 down.",
    panels: [lamp()],
  },
  "push-or-pull": {
    description:
      "Two free-body diagrams of a crate of 196 newtons. Pulled with 120 newtons at a slant upwards, the normal force is 136 and the friction 40.8. Pushed with 120 at a slant downwards, the normal force is 256 and the friction 76.8.",
    panels: [pushPull()],
  },
  "table-and-bucket": {
    description:
      "A block of 4.0 kilograms on a table, joined by a string over a pulley at the edge to a hanging bucket of 1.0 kilogram. In the diagrams the tension T pulls the block sideways and the bucket up. The weight mg of the bucket is longer than T.",
    panels: [tableBucket()],
  },
  atwood: {
    description:
      "Two masses, 3.0 and 2.0 kilograms, hang on one string over a pulley. In the diagrams both are pulled up by the same tension, 23.5 newtons. The weights are 29.4 and 19.6 newtons, one more and one less than the tension.",
    panels: [atwood()],
  },
  "box-on-board": {
    description:
      "A box on a board that is pulled to the right by a force F. Drawn apart, the friction by the board pushes the box to the right, and the friction by the box pushes the board to the left, equally hard.",
    panels: [boxBoard()],
  },
}
