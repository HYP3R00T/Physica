// Drawings for "Points and displacements" and the vector equations of lines and planes.
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { from, middle, type Place } from "./vectors.ts"

/** The two homes of the note, in kilometres on the map. */
const [HOME_A, HOME_B]: Place[] = [
  [1, 2],
  [7, 10],
]
const partWay = () => {
  const km = 27
  const at = (x: number, y: number) => from([210, 296], x * km, y * km)
  const along = (t: number) => at(HOME_A[0] + t * (HOME_B[0] - HOME_A[0]), HOME_A[1] + t * (HOME_B[1] - HOME_A[1]))
  const ticks = [
    range(1, 9).map((x) => `M${at(x, 0).join(" ")}v5`),
    range(1, 10).map((y) => `M${at(0, y).join(" ")}h-5`),
  ]
  return panel(
    660,
    326,
    path(through([at(0, 10.4), at(0, 0), at(9.4, 0)]) + ticks.flat().join(""), "faint"),
    arrow(along(0), along(1), "red"),
    [along(0), along(0.25), along(0.5)].map((place) => dot(...place)),
    word("A", along(0)[0] - 10, along(0)[1] + 4, "i end"),
    word("B", along(1)[0] + 14, along(1)[1] + 8, "i"),
    word("a quarter", along(0.25)[0] + 16, along(0.25)[1] + 10),
    word("halfway", along(0.5)[0] + 16, along(0.5)[1] + 10),
  )
}

/** Where the aircraft is at first, and how far it goes in a minute, in kilometres east and north. */
const [START, MINUTE]: Place[] = [
  [-10, -5],
  [4, 3],
]
const flight = () => {
  const km = 24
  const at = (x: number, y: number) => from([330, 196], x * km, y * km)
  const after = (t: number) => at(START[0] + t * MINUTE[0], START[1] + t * MINUTE[1])
  const nearest = -(START[0] * MINUTE[0] + START[1] * MINUTE[1]) / (MINUTE[0] ** 2 + MINUTE[1] ** 2)
  return panel(
    660,
    344,
    path(through([after(-0.15), after(4.1)]), "blue"),
    arrow(after(0), after(1), "red"),
    path(through([at(0, 0), after(nearest)]), "dash"),
    range(0, 4).map((t) => dot(...after(t))),
    `<circle class="strong" cx="${at(0, 0)[0]}" cy="${at(0, 0)[1]}" r="6"/>`,
    range(0, 4).map((t) => word(`${t} min`, after(t)[0] - 10, after(t)[1] - 12, "end")),
    word("tower", at(0, 0)[0] + 16, at(0, 0)[1] + 8),
    word("d", after(0.55)[0] + 14, after(0.55)[1] + 16, "r bold"),
  )
}

const acrossPath = () => {
  const [p, q]: Place[] = [
    [110, 190],
    [430, 50],
  ]
  const foot: Place = [q[0], p[1]]
  const turn = Math.atan2(p[1] - q[1], q[0] - p[0])
  return panel(
    660,
    236,
    path(`M30 ${p[1]}H620`, "blue"),
    path(`M${p[0] + 74} ${p[1]}A74 74 0 0 0 ${p[0] + 74 * Math.cos(turn)} ${p[1] - 74 * Math.sin(turn)}`, "thin"),
    arrow(p, q),
    arrow(p, from(p, 170, 0), "blue"),
    path(through([q, foot]), "red dash"),
    dot(...p),
    dot(...q),
    word("p", p[0], p[1] + 30, "bold mid"),
    word("q", q[0] + 14, q[1] + 2, "bold"),
    word("d", p[0] + 150, p[1] + 30, "b bold mid"),
    word("θ", p[0] + 86, p[1] - 12, "i"),
    word("q − p", middle(p, q)[0] - 16, middle(p, q)[1] - 10, "bold end"),
    word("distance", q[0] + 14, middle(q, foot)[1] + 8, "r"),
  )
}

const tabletop = () => {
  const at: Place = [118, 142]
  return panel(
    270,
    214,
    path("M8 150L118 92L262 136L146 200Z", "wash"),
    arrow(at, [118, 26], "red"),
    arrow(at, [214, 142], "blue"),
    arrow(at, [70, 150], "blue"),
    arrow(at, [142, 180], "blue"),
    dot(...at),
    word("n", 132, 42, "r bold"),
  )
}

export const places: Record<string, Drawing> = {
  "part-way": {
    description:
      "A map with a mark at every kilometre along two edges. An arrow leads from A, 1 across and 2 up, to B, 7 across and 10 up. The points a quarter of the way and halfway are marked on it.",
    panels: [partWay()],
  },
  flight: {
    description:
      "The straight path of an aircraft seen from above, with its place marked at every minute from 0 to 4. The arrow d is the step of one minute. A dashed line from a tower meets the path at a right angle, a little after 2 minutes.",
    panels: [flight()],
  },
  "across-path": {
    description:
      "A line with the point p and the step d on it. The arrow q − p leads from p to a point q above the line, at the angle θ to d. A dashed line from q meets the line at a right angle, and its length is the distance.",
    panels: [acrossPath()],
  },
  tabletop: {
    description: "A flat surface with three arrows lying in it, and an arrow n standing at a right angle to it.",
    panels: [tabletop()],
  },
}
