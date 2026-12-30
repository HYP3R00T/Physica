// Drawings for "Scalars and vectors" and "Vector addition".
import { arrow, type Drawing, dot, panel, path, through, word } from "./ink.ts"

export type Place = [number, number]
export const from = ([x, y]: Place, across: number, up: number): Place => [x + across, y - up]
export const middle = (p: Place, q: Place): Place => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]

/** The two walks of the note, in kilometres. */
const [A, B] = [3, 4]

const secondWalk = () => {
  const km = 40
  const home: Place = [210, 204]
  const stop = from(home, A * km, 0)
  const [on, side, back] = [from(stop, B * km, 0), from(stop, 0, B * km), from(stop, -B * km, 0)]
  return panel(
    660,
    390,
    `<circle class="faint" cx="${stop[0]}" cy="${stop[1]}" r="${B * km}"/>`,
    path(through([stop, on]), "blue dash"),
    arrow(home, stop, "strong"),
    arrow(stop, side, "blue"),
    arrow(home, side, "red"),
    dot(...home),
    [on, side, back].map((end) => dot(...end)),
    word("home", home[0] + 4, home[1] + 30, "mid"),
    word("3 km", home[0] + 80, home[1] - 12, "mid"),
    word("4 km", stop[0] + 12, stop[1] - 76, "b"),
    word("5 km from home", side[0], side[1] - 18, "r mid"),
    word("7 km", on[0] + 16, on[1] + 6),
    word("1 km", back[0] - 16, back[1] + 6, "end"),
  )
}

const sameArrow = () => {
  const tails: Place[] = [
    [18, 92],
    [96, 142],
    [150, 74],
  ]
  return panel(
    270,
    160,
    tails.map((tail) => arrow(tail, from(tail, 96, 48), "blue")),
  )
}

const orders = () => {
  const home: Place = [40, 220]
  const [a, b]: Place[] = [
    [210, 30],
    [100, 140],
  ]
  const [first, second] = [from(home, ...a), from(home, ...b)]
  const end = from(first, ...b)
  return panel(
    430,
    270,
    arrow(home, first, "blue"),
    arrow(first, end, "blue"),
    arrow(home, second, "blue dash"),
    arrow(second, end, "blue dash"),
    arrow(home, end, "red"),
    dot(...home),
    word("a", middle(home, first)[0], middle(home, first)[1] + 28, "b bold mid"),
    word("b", middle(first, end)[0] + 16, middle(first, end)[1] + 10, "b bold"),
    word("b", middle(home, second)[0] - 14, middle(home, second)[1] - 4, "b bold end"),
    word("a", middle(second, end)[0], middle(second, end)[1] - 14, "b bold mid"),
    word("a + b", home[0] + 196, home[1] - 82, "r bold"),
  )
}

const manyWalks = () => {
  const legs: Place[] = [
    [110, 60],
    [60, 100],
    [120, -40],
    [50, -90],
  ]
  const places: Place[] = [[40, 220]]
  for (const leg of legs) places.push(from(places[places.length - 1], ...leg))
  const end = places[places.length - 1]
  return panel(
    430,
    270,
    legs.map((_, i) => arrow(places[i], places[i + 1], "blue")),
    arrow(places[0], end, "red"),
    dot(...places[0]),
    word("resultant", 236, 238, "r mid"),
  )
}

const TURN = (50 * Math.PI) / 180
const splitWalk = () => {
  const km = 72
  const home: Place = [110, 270]
  const stop = from(home, A * km, 0)
  const [along, across] = [B * km * Math.cos(TURN), B * km * Math.sin(TURN)]
  const corner = from(stop, along, 0)
  const end = from(corner, 0, across)
  const bend = [from(stop, 46, 0), from(stop, 46 * Math.cos(TURN), 46 * Math.sin(TURN))]
  return panel(
    660,
    320,
    path(through([stop, corner, end]), "blue dash"),
    path(`M${bend[0].join(" ")}A46 46 0 0 0 ${bend[1].join(" ")}`, "thin"),
    arrow(home, stop, "strong"),
    arrow(stop, end, "blue"),
    arrow(home, end, "red"),
    dot(...home),
    word("a", middle(home, stop)[0], home[1] + 32, "bold mid"),
    word("b", middle(stop, end)[0] + 6, middle(stop, end)[1] + 34, "b bold"),
    word("θ", stop[0] + 54, stop[1] - 18, "i"),
    word("b cos θ", middle(stop, corner)[0], home[1] + 32, "b i mid"),
    word("b sin θ", end[0] + 14, middle(corner, end)[1], "b i"),
    word("a + b", middle(home, end)[0] - 16, middle(home, end)[1] - 16, "r bold end"),
  )
}

const twoOrigins = () => {
  const [o, p, a, b]: Place[] = [
    [40, 176],
    [218, 186],
    [82, 62],
    [196, 40],
  ]
  return panel(
    270,
    214,
    [a, b].map((to) => arrow(o, to, "blue")),
    [a, b].map((to) => arrow(p, to, "blue dash")),
    arrow(a, b, "red"),
    dot(...o),
    dot(...p),
    word("O", o[0], o[1] + 26, "i mid"),
    word("P", p[0], p[1] + 24, "i mid"),
    word("A", a[0] - 10, a[1] - 4, "i end"),
    word("B", b[0] + 10, b[1] - 2, "i"),
  )
}

const threePulls = () => {
  const newton = 23
  const ring: Place = [126, 118]
  const pull = (x: number, y: number) => {
    const long = Math.hypot(x, y)
    const at = (reach: number) => from(ring, (x / long) * reach, (y / long) * reach)
    return arrow(at(9), at(9 + long * newton), x < 0 ? "red" : "blue")
  }
  return panel(
    270,
    230,
    pull(A, 0),
    pull(0, B),
    pull(-A, -B),
    `<circle class="strong" cx="${ring[0]}" cy="${ring[1]}" r="9"/>`,
    word("3 N", ring[0] + 86, ring[1] + 6, "b"),
    word("4 N", ring[0] + 12, ring[1] - 74, "b"),
    word("5 N", ring[0] - 30, ring[1] + 88, "r"),
  )
}

export const vectors: Record<string, Drawing> = {
  "second-walk": {
    description:
      "An arrow of 3 km goes from home to the centre of a circle with a radius of 4 km. Three points of the circle are marked. Straight on is 7 km from home, at a right angle is 5 km from home, and straight back is 1 km from home, on the other side of it.",
    panels: [secondWalk()],
  },
  "same-arrow": {
    description: "Three arrows in different places, with the same length and the same direction.",
    panels: [sameArrow()],
  },
  "either-order": {
    description:
      "Left: a parallelogram. Arrow a and then arrow b lead from one corner to the opposite corner, and so do b and then a. The diagonal between those corners is a + b. Right: four arrows tip to tail, and one arrow from the first tail to the last tip.",
    wide: true,
    panels: [orders(), manyWalks()],
  },
  "split-walk": {
    description:
      "Arrow a points to the right. Arrow b starts at its tip and is turned upward by the angle θ. Dashed lines split b into b cos θ along the direction of a and b sin θ at a right angle to it. The arrow a + b closes the large right-angled triangle.",
    panels: [splitWalk()],
  },
  "two-origins": {
    description:
      "Two points A and B, with an arrow from A to B. From an origin O two arrows go to A and B. From another origin P two other arrows go to the same points.",
    panels: [twoOrigins()],
  },
  "three-pulls": {
    description:
      "A ring pulled by three arrows. One of 3 N points right, one of 4 N points up, and one of 5 N points down to the left, exactly against the sum of the other two.",
    panels: [threePulls()],
  },
}
