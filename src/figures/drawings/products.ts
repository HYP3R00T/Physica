// Drawings for "Scalar product", "Vector product in three dimensions" and "Triple products".
import { arrow, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"
import { from, middle, type Place } from "./vectors.ts"

const RIGHT = Math.PI / 180

const shadow = () => {
  const [turn, a, b] = [40 * RIGHT, 250, 330]
  const start: Place = [150, 206]
  const tip = from(start, a * Math.cos(turn), a * Math.sin(turn))
  const foot = from(start, a * Math.cos(turn), 0)
  const bend = from(start, 52 * Math.cos(turn), 52 * Math.sin(turn))
  return panel(
    660,
    250,
    path(through([tip, foot]), "dash"),
    path(`M${start[0] + 52} ${start[1]}A52 52 0 0 0 ${bend[0]} ${bend[1]}`, "thin"),
    arrow(start, from(start, b, 0)),
    path(through([start, foot]), "red"),
    arrow(start, tip, "blue"),
    dot(...start),
    word("θ", start[0] + 64, start[1] - 16, "i"),
    word("a", middle(start, tip)[0] - 14, middle(start, tip)[1] - 8, "b bold end"),
    word("b", start[0] + b + 14, start[1] + 6, "bold"),
    word("a cos θ", middle(start, foot)[0], start[1] + 30, "r i mid"),
  )
}

const spanner = () => {
  const bolt: Place = [130, 88]
  const hand = from(bolt, 300, 0)
  const pull = (degrees: number, long: number): Place =>
    from(hand, long * Math.cos(degrees * RIGHT), -long * Math.sin(degrees * RIGHT))
  return panel(
    660,
    232,
    path(`M${bolt[0] + 20} 76H${hand[0] + 12}V100H${bolt[0] + 20}`, "wash"),
    `<circle class="wash" cx="${bolt[0]}" cy="${bolt[1]}" r="32"/>`,
    path(
      `${through(range(0, 5).map((i) => from(bolt, 16 * Math.cos(i * 60 * RIGHT), 16 * Math.sin(i * 60 * RIGHT))))}Z`,
    ),
    arrow(bolt, hand, "blue"),
    arrow(hand, pull(90, 112), "red"),
    arrow(hand, pull(30, 112), "red dash"),
    dot(...bolt),
    word("r", middle(bolt, hand)[0], 60, "b bold mid"),
    word("F", hand[0] - 14, hand[1] + 74, "r bold end"),
    word("at 30°", pull(30, 112)[0], pull(30, 112)[1] + 34, "r mid"),
  )
}

const rightHand = () => {
  const at: Place = [92, 148]
  const [a, b]: Place[] = [
    [120, -28],
    [52, 34],
  ]
  const [tipA, tipB] = [from(at, ...a), from(at, ...b)]
  return panel(
    270,
    214,
    path(`${through([at, tipA, from(tipA, ...b), tipB])}Z`, "wash"),
    arrow(at, tipA, "blue"),
    arrow(at, tipB, "blue"),
    arrow(at, [at[0], 20], "red"),
    dot(...at),
    word("a", tipA[0] - 30, tipA[1] + 22, "b bold end"),
    word("b", tipB[0] - 22, tipB[1] - 8, "b bold end"),
    word("a × b", at[0] + 14, 40, "r bold"),
  )
}

const stacks = () => {
  const [sheets, thick, wide, base] = [14, 9, 170, 176]
  const stack = (x: number, lean: number) =>
    range(0, sheets - 1).map((i) => {
      const left = x + i * lean
      const y = base - i * thick
      return path(`M${left} ${y}h${wide}v${-thick}h${-wide}Z`, "wash")
    })
  const top = base - sheets * thick
  return panel(
    660,
    222,
    stack(60, 0),
    stack(340, 7),
    path(`M300 ${top}V${base}M294 ${top}h12M294 ${base}h12`, "red"),
    word("same height", 300, base + 30, "r mid"),
  )
}

/** Three arrows in a triangle, seen from the tip of a: as they are, and turned a quarter turn and stretched. */
const quarterTurn = () => {
  const [b, c]: Place[] = [
    [130, 16],
    [-14, 84],
  ]
  const turned = ([x, y]: Place): Place => [-y * 1.25, x * 1.25]
  const triangle = (at: Place, first: Place, second: Place) => {
    const corner = from(at, ...first)
    const tip = from(corner, ...second)
    return {
      corner,
      tip,
      drawn: [
        arrow(at, corner, "blue"),
        arrow(corner, tip, "blue"),
        arrow(at, tip, "red"),
        `<circle class="" cx="${at[0]}" cy="${at[1]}" r="10"/>`,
        dot(...at),
      ],
    }
  }
  const [left, right]: Place[] = [
    [80, 196],
    [500, 196],
  ]
  const [before, after] = [triangle(left, b, c), triangle(right, turned(b), turned(c))]
  return panel(
    660,
    244,
    before.drawn,
    after.drawn,
    word("a", left[0] - 18, left[1] + 30, "bold end"),
    word("a", right[0] + 18, right[1] + 30, "bold"),
    word("b", middle(left, before.corner)[0] + 6, middle(left, before.corner)[1] + 30, "b bold mid"),
    word("c", before.corner[0] + 8, before.corner[1] - 34, "b bold"),
    word("b + c", middle(left, before.tip)[0] - 14, middle(left, before.tip)[1] - 10, "r bold end"),
    word("a × b", middle(right, after.corner)[0] + 14, middle(right, after.corner)[1] + 8, "b bold"),
    word("a × c", middle(after.corner, after.tip)[0], after.corner[1] - 8, "b bold mid"),
    word("a × (b + c)", middle(right, after.tip)[0] - 18, middle(right, after.tip)[1] + 20, "r bold end"),
  )
}

export const products: Record<string, Drawing> = {
  "quarter-turn": {
    description:
      "A view with the arrow a pointing straight at you. On the left, b and then c make a triangle with their sum. On the right is the same triangle after a quarter turn anticlockwise, a little larger. Its sides are a × b, a × c and a × (b + c).",
    panels: [quarterTurn()],
  },
  shadow: {
    description:
      "Arrows a and b start at one point with the angle θ between them. A dashed line drops from the tip of a onto b at a right angle, and marks off the length a cos θ along b.",
    panels: [shadow()],
  },
  spanner: {
    description:
      "A spanner on a bolt. The arrow r goes from the bolt to the hand. A pull F at the hand is drawn at a right angle to the spanner, and again, dashed, at only 30° to it.",
    panels: [spanner()],
  },
  "right-hand": {
    description:
      "Arrows a and b lie on a flat surface and make a parallelogram. The arrow a × b stands straight up from it.",
    panels: [rightHand()],
  },
  stacks: {
    description: "Two stacks of the same sheets of paper. One stands straight and one leans. They are equally high.",
    panels: [stacks()],
  },
}
