// Drawings for "Special vectors and relationships", "Vector subtraction" and "Scalar multiplication".
import { arrow, type Drawing, dot, panel, path, through, word } from "./ink.ts"
import { from, middle, type Place } from "./vectors.ts"

const pairs = () => {
  const row = 112
  return panel(
    660,
    170,
    arrow([20, row], [130, row - 50], "blue"),
    arrow([66, row + 6], [154, row - 34], "blue"),
    word("parallel", 86, 156, "mid"),
    arrow([260, row], [370, row - 50], "blue"),
    arrow([394, row - 34], [306, row + 6], "red"),
    word("antiparallel", 326, 156, "mid"),
    arrow([530, row], [618, row - 40], "blue"),
    arrow([530, row], [494, row - 79], "red"),
    word("orthogonal", 566, 156, "mid"),
  )
}

const corner = () => {
  const at: Place = [112, 132]
  const [along, away, up]: Place[] = [
    [234, 160],
    [38, 196],
    [112, 22],
  ]
  return panel(
    270,
    214,
    path(`${through([at, along, [along[0] - 74, along[1] + 64 - 18], away])}Z`, "wash"),
    arrow(at, along, "blue"),
    arrow(at, away, "blue"),
    arrow(at, up, "red"),
    dot(...at),
  )
}

const friends = () => {
  const km = 58
  const door: Place = [220, 276]
  const [first, second] = [from(door, 3 * km, 0), from(door, 0, 4 * km)]
  return panel(
    660,
    320,
    arrow(door, first, "blue"),
    arrow(door, second, "blue"),
    arrow(first, second, "red"),
    dot(...door),
    word("the door", door[0] - 14, door[1] + 6, "end"),
    word("a", middle(door, first)[0], door[1] + 30, "b bold mid"),
    word("b", door[0] - 14, middle(door, second)[1], "b bold end"),
    word("b − a", middle(first, second)[0] + 16, middle(first, second)[1] - 6, "r bold"),
  )
}

const bounce = () => {
  const [wall, speed] = [236, 92]
  return panel(
    270,
    196,
    path(`M${wall} 12V184`, "strong"),
    arrow([wall - 20 - speed, 40], [wall - 20, 40], "blue"),
    word("before", 96, 46, "b end"),
    arrow([wall - 20, 98], [wall - 20 - speed, 98], "blue"),
    word("after", 96, 104, "b end"),
    arrow([wall - 20, 152], [wall - 20 - 2 * speed, 152], "red"),
    word("change", wall - 20 - speed, 182, "r mid"),
  )
}

const stretched = () => {
  const [ground, u, v] = [138, 88, 44]
  const one = (x: number, k: number, name: string, look: string) => {
    const tail: Place = k < 0 ? [x - k * u, ground + k * v] : [x, ground]
    return [
      arrow(tail, from(tail, k * u, k * v), look),
      word(name, x + (Math.abs(k) * u) / 2, 184, `${look[0]} bold mid`),
    ]
  }
  return panel(
    660,
    200,
    one(20, 1, "a", "blue"),
    one(176, 2, "2a", "red"),
    one(420, 0.5, "½a", "red"),
    one(540, -1, "−a", "red"),
  )
}

const enlarged = () => {
  const [a, b]: Place[] = [
    [110, 0],
    [34, 78],
  ]
  const triangle = (home: Place, k: number, names: string[]) => {
    const stop = from(home, k * a[0], k * a[1])
    const end = from(stop, k * b[0], k * b[1])
    return [
      arrow(home, stop, "blue"),
      arrow(stop, end, "blue"),
      arrow(home, end, "red"),
      word(names[0], middle(home, stop)[0], home[1] + 28, "b bold mid"),
      word(names[1], middle(stop, end)[0] + 12, middle(stop, end)[1] + 12, "b bold"),
      word(names[2], middle(home, end)[0] - 14, middle(home, end)[1] - 8, "r bold end"),
    ]
  }
  return panel(660, 226, triangle([70, 184], 1, ["a", "b", "a + b"]), triangle([310, 184], 2, ["2a", "2b", "2(a + b)"]))
}

export const arrows: Record<string, Drawing> = {
  "special-pairs": {
    description:
      "Three pairs of arrows. The first two point the same way, though one is shorter. The second two lie along one direction and point opposite ways. The third two make a right angle.",
    panels: [pairs()],
  },
  "room-corner": {
    description: "The corner of a room. Two arrows run along the floor from it, and a third goes straight up.",
    panels: [corner()],
  },
  "two-friends": {
    description:
      "From one door, arrow a goes 3 km to the right and arrow b goes 4 km up. The arrow b − a goes from the tip of a to the tip of b.",
    panels: [friends()],
  },
  bounce: {
    description:
      "A ball's velocity before it meets a wall points at the wall. Afterwards it is as long and points away. The change points away from the wall and is twice as long.",
    panels: [bounce()],
  },
  stretched: {
    description:
      "The arrow a, then 2a, twice as long in the same direction, half of a, and minus a, as long as a and pointing the other way.",
    panels: [stretched()],
  },
  enlarged: {
    description:
      "A triangle made of a, then b, and their sum. Beside it the same triangle at twice the size, made of 2a, then 2b, and 2(a + b).",
    panels: [enlarged()],
  },
}
