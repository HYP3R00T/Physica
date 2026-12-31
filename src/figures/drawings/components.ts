// Drawings for "Cartesian components", "Component operations", "Vector resolution" and "Linear combinations".
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { from, middle, type Place } from "./vectors.ts"

const RIGHT = Math.PI / 180
/** Squared paper: a place on it, given in squares from the origin, and its lines. */
const squares = (origin: Place, size: number, [left, right]: Place, [down, up]: Place) => {
  const at = (x: number, y: number) => from(origin, x * size, y * size)
  const lines = [
    range(left, right).map((x) => through([at(x, down), at(x, up)])),
    range(down, up).map((y) => through([at(left, y), at(right, y)])),
  ]
  return { at, paper: path(lines.flat().join(""), "thin") }
}

const acrossAndUp = () => {
  const { at, paper } = squares([190, 220], 46, [0, 6], [0, 4])
  return panel(
    660,
    262,
    paper,
    arrow(at(0, 0), at(4, 0), "blue dash"),
    arrow(at(4, 0), at(4, 3), "blue dash"),
    arrow(at(0, 0), at(4, 3), "red"),
    dot(...at(0, 0)),
    word("4 across", at(2, 0)[0], at(2, 0)[1] + 28, "b mid"),
    word("3 up", at(4, 0)[0] + 12, at(4, 1.4)[1], "b"),
    word("a", at(1.8, 0)[0], at(0, 1.75)[1], "r bold mid"),
  )
}

const boxDiagonal = () => {
  const [w, d, h] = [104, 78, 138]
  const at: Place = [52, 178]
  const deep = (p: Place): Place => from(p, d * 0.72, d * 0.42)
  const right = from(at, w, 0)
  const far = deep(right)
  const up = (p: Place) => from(p, 0, h)
  return panel(
    270,
    214,
    path(`${through([at, right, far, deep(at)])}Z`, "wash"),
    path(through([deep(at), up(deep(at)), up(at), up(right), up(far), up(deep(at))]) + through([at, up(at)]), "thin"),
    path(through([right, up(right)]), "thin"),
    path(through([at, far]), "blue dash"),
    path(through([far, up(far)]), "blue dash"),
    arrow(at, up(far), "red"),
    dot(...at),
  )
}

/** Three legs of a walk, in kilometres east and north. */
const LEGS: Place[] = [
  [4, 1],
  [-1, 3],
  [-6, -1],
]
const wayHome = () => {
  const { at, paper } = squares([300, 236], 44, [-4, 5], [0, 5])
  const stops: Place[] = [[0, 0]]
  for (const [x, y] of LEGS) {
    const [px, py] = stops[stops.length - 1]
    stops.push([px + x, py + y])
  }
  const end = stops[stops.length - 1]
  return panel(
    660,
    276,
    paper,
    LEGS.map((_, i) => arrow(at(...stops[i]), at(...stops[i + 1]), "blue")),
    arrow(at(0, 0), at(...end), "red"),
    dot(...at(0, 0)),
    word("hut", at(0, 0)[0], at(0, 0)[1] + 28, "mid"),
  )
}

const oneRatio = () => {
  const { at, paper } = squares([135, 112], 30, [-4, 4], [-3, 3])
  return panel(270, 222, paper, arrow(at(0, 0), at(-3, 3), "red"), arrow(at(0, 0), at(3, -3), "blue"), dot(...at(0, 0)))
}

const sledge = () => {
  const newton = 5.2
  const [across, up] = [50 * Math.cos(30 * RIGHT) * newton, 50 * Math.sin(30 * RIGHT) * newton]
  const front: Place = [250, 176]
  const end = from(front, across, up)
  const corner = from(front, across, 0)
  return panel(
    660,
    222,
    path("M20 206H640", "thin"),
    path(`M96 162H${front[0]}V176H96Z`, "wash"),
    path(`M116 176V200M226 176V200M92 200H238Q262 200 264 184`, "strong"),
    arrow(front, corner, "blue"),
    arrow(corner, end, "blue"),
    arrow(front, end, "red"),
    path(`M${front[0] + 70} ${front[1]}A70 70 0 0 0 ${from(front, 70 * Math.cos(30 * RIGHT), 35).join(" ")}`, "thin"),
    word("30°", front[0] + 84, front[1] - 14),
    word("50 N", middle(front, end)[0] - 16, middle(front, end)[1] - 12, "r end"),
    word("forward", middle(front, corner)[0] + 40, front[1] + 22, "b mid"),
    word("upward", corner[0] + 14, middle(corner, end)[1] + 6, "b"),
  )
}

/** The slope is drawn at 20° so that its two parts can be told apart. */
const slope = () => {
  const lean = 20 * RIGHT
  const weight = 124
  const car: Place = [150, 66]
  const down = from(car, 0, -weight)
  const into = weight * Math.cos(lean)
  const foot = from(car, into * Math.sin(lean), -into * Math.cos(lean))
  const road = (x: number): Place => [x, car[1] + 8 - (x - car[0]) * Math.tan(lean)]
  return panel(
    270,
    222,
    path(through([road(10), road(262)]), "strong"),
    arrow(car, foot, "blue"),
    arrow(foot, down, "blue"),
    arrow(car, down, "red"),
    dot(...car),
    word("weight", car[0] - 14, car[1] + 84, "r end"),
  )
}

const skewStreets = () => {
  const block = 48
  const [u, v]: Place[] = [
    [block, 0],
    [block * Math.cos(60 * RIGHT), block * Math.sin(60 * RIGHT)],
  ]
  const home: Place = [200, 252]
  const at = (m: number, n: number) => from(home, m * u[0] + n * v[0], m * u[1] + n * v[1])
  return panel(
    660,
    288,
    path(
      [range(0, 3).map((m) => through([at(m, 0), at(m, 5)])), range(0, 5).map((n) => through([at(0, n), at(3, n)]))]
        .flat()
        .join(""),
      "thin",
    ),
    arrow(at(0, 0), at(3, 0), "blue"),
    arrow(at(3, 0), at(3, 4), "blue"),
    arrow(at(0, 0), at(3, 4), "red"),
    dot(...home),
    word("3 blocks", at(1.5, 0)[0], home[1] + 28, "b mid"),
    word("4 blocks", at(3, 2)[0] + 18, at(3, 2)[1] + 8, "b"),
  )
}

/** What one push of each lever does to the pen. */
const [U, V]: Place[] = [
  [2, 1],
  [1, 3],
]
const twoLevers = () => {
  const size = 29
  const home: Place = [240, 288]
  const at = (m: number, n: number) => from(home, (m * U[0] + n * V[0]) * size, (m * U[1] + n * V[1]) * size)
  return panel(
    660,
    322,
    path(
      [range(0, 3).map((m) => through([at(m, 0), at(m, 2)])), range(0, 2).map((n) => through([at(0, n), at(3, n)]))]
        .flat()
        .join(""),
      "thin",
    ),
    arrow(at(0, 0), at(1, 0), "blue"),
    arrow(at(1, 0), at(1, 1), "blue"),
    arrow(at(1, 1), at(1, 2), "blue"),
    arrow(at(0, 0), at(1, 2), "red"),
    dot(...home),
    word("u", middle(at(0, 0), at(1, 0))[0] + 8, middle(at(0, 0), at(1, 0))[1] + 26, "b bold"),
    word("v", middle(at(1, 0), at(1, 1))[0] + 14, middle(at(1, 0), at(1, 1))[1] + 8, "b bold"),
    word("v", middle(at(1, 1), at(1, 2))[0] + 14, middle(at(1, 1), at(1, 2))[1] + 8, "b bold"),
    word("(4, 7)", at(1, 2)[0] - 12, at(1, 2)[1] - 8, "r end"),
  )
}

const unitArrow = () => {
  const [at, long]: [Place, number] = [[135, 150], 100]
  const tip = (degrees: number) => from(at, long * Math.cos(degrees * RIGHT), long * Math.sin(degrees * RIGHT))
  const foot = (degrees: number) => from(at, long * Math.cos(degrees * RIGHT), 0)
  return panel(
    270,
    200,
    path(`M12 ${at[1]}H258M${at[0]} ${at[1]}V30`, "faint"),
    path(`M${at[0] + long} ${at[1]}A${long} ${long} 0 0 0 ${at[0] - long} ${at[1]}`, "faint"),
    [40, 130].map((turn) => path(through([tip(turn), foot(turn)]), "dash")),
    [40, 130].map((turn) => path(through([at, foot(turn)]), "red")),
    [40, 130].map((turn) => arrow(at, tip(turn), "blue")),
    dot(...at),
    word("40°", tip(40)[0] + 6, tip(40)[1] - 8, "b"),
    word("130°", tip(130)[0] - 6, tip(130)[1] - 8, "b end"),
    word("0.77", (at[0] + foot(40)[0]) / 2, at[1] + 26, "r mid"),
    word("−0.64", (at[0] + foot(130)[0]) / 2, at[1] + 26, "r mid"),
  )
}

export const components: Record<string, Drawing> = {
  "unit-arrow": {
    description:
      "Two arrows of length 1 from one point, turned 40° and 130° from the first axis. A dashed line drops from each tip to the axis. The first reaches 0.77 forward along it, the second 0.64 backwards.",
    panels: [unitArrow()],
  },
  "across-and-up": {
    description: "An arrow a on squared paper. It goes 4 squares across and 3 squares up.",
    panels: [acrossAndUp()],
  },
  "box-diagonal": {
    description:
      "A box with an arrow from one bottom corner to the opposite top corner. Dashed lines show the diagonal of the floor and the upright edge below the tip.",
    panels: [boxDiagonal()],
  },
  "way-home": {
    description:
      "A map with squares of 1 km. From a hut three arrows follow each other: 4 east and 1 north, then 1 west and 3 north, then 6 west and 1 south. One arrow from the hut to the end goes 3 west and 3 north.",
    panels: [wayHome()],
  },
  "one-ratio": {
    description:
      "Two arrows from one point on squared paper. One goes 3 squares left and 3 up, the other 3 right and 3 down. They are opposite.",
    panels: [oneRatio()],
  },
  sledge: {
    description:
      "A sledge on level snow, pulled by a rope with 50 N at 30° above the ground. The pull is split into a forward part and a smaller upward part.",
    panels: [sledge()],
  },
  slope: {
    description:
      "A car on a slope, drawn as a dot. Its weight points straight down and is split into a large part into the slope and a small part along it, downhill.",
    panels: [slope()],
  },
  "skew-streets": {
    description:
      "A town whose streets cross at 60° instead of 90°. From one crossing, 3 blocks along one street and 4 along the other lead to a second crossing, and one arrow joins the two directly.",
    panels: [skewStreets()],
  },
  "two-levers": {
    description:
      "Arrow u goes 2 across and 1 up, and arrow v goes 1 across and 3 up. One u and then two v lead to the point 4 across and 7 up. A slanted grid shows the other places that whole steps reach.",
    panels: [twoLevers()],
  },
}
