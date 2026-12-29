import { BAND, fitted, mean, type Pair, SPRING } from "../data/readings.ts"
import { box, type Drawing, dot, panel, path, range, through, word } from "./ink.ts"

/** The same length, read eight times. */
export const REPEATS = [17.9, 18.1, 17.8, 17.9, 18.0, 17.9, 17.7, 17.9]

const coil = (x: number, end: number) =>
  through(
    range(0, 160).map((i): [number, number] => {
      const k = Math.min(1, Math.max(0, (i / 160 - 0.05) / 0.9))
      return [x + Math.sin(k * 9 * Math.PI * 2) * 13, 14 + ((end - 14) * i) / 160]
    }),
  )

const graph = () => {
  const X = (g: number) => 70 + (g / 330) * 560
  const Y = (cm: number) => 290 - (cm / 26) * 260
  return panel(
    660,
    356,
    path("M70 22V290H640"),
    [0, 100, 200, 300].map((g) => path(`M${X(g)} 290v6`) + word(String(g), X(g), 318, "mid q")),
    [10, 20].map((cm) => path(`M70 ${Y(cm)}h-6`) + word(String(cm), 56, Y(cm) + 6, "end q")),
    SPRING.map(([g, cm]) => dot(X(g), Y(cm), 5)),
    word("length, cm", 82, 28, "i q"),
    word("mass, g", 640, 350, "i q end"),
  )
}

const left = (title: string, pairs: Pair[]) => {
  const { slope, lift } = fitted(pairs)
  const X = (g: number) => 60 + (g / 330) * 350
  const Y = (cm: number) => 178 - ((cm - 12) / 13) * 150
  const rest = pairs.map(([g, cm]): [number, number] => [X(g), 262 - (cm - slope * g - lift) * 50])
  return panel(
    430,
    330,
    word(`${title}, length in cm`, 72, 24, "i q"),
    [12, 24].map((cm) => word(String(cm), 50, Y(cm) + 6, "end q")),
    path("M60 14V178H410"),
    path(through([0, 325].map((g): [number, number] => [X(g), Y(lift + slope * g)])), "red"),
    pairs.map(([g, cm]) => dot(X(g), Y(cm))),
    path("M60 212V312"),
    path("M60 262H410", "red"),
    [-1, 0, 1].map((cm) => word(String(cm).replace("-", "−"), 50, 268 - cm * 50, "end q")),
    rest.map(([x, y]) => path(`M${x} 262V${y}`, "blue") + dot(x, y)),
  )
}

const heap = () => {
  const at = (cm: number) => 135 + (cm - mean(REPEATS)) * 170
  const seen: Record<number, number> = {}
  return panel(
    270,
    160,
    path("M15 108H255"),
    [17.5, 18, 18.5].map((cm) => path(`M${at(cm)} 108v7`) + word(cm.toFixed(1), at(cm), 132, "mid q")),
    REPEATS.map((cm) => {
      seen[cm] = (seen[cm] ?? 0) + 1
      return dot(at(cm), 110 - seen[cm] * 15, 5.5)
    }),
    path(`M${at(mean(REPEATS))} 108V20`, "red"),
    word("mean", at(mean(REPEATS)) + 8, 26, "r"),
    word("length, cm", 255, 156, "i q end"),
  )
}

export const data: Record<string, Drawing> = {
  "loaded-spring": {
    description: "A spring hangs beside its own self with a weight on it. With the weight it is longer.",
    panels: [
      panel(
        270,
        210,
        path("M20 14H240", "strong"),
        path(coil(70, 110)),
        path(coil(180, 156)),
        box(162, 156, 36, 30, "wash"),
        box(162, 156, 36, 30),
        path("M70 110H150", "thin dash"),
        path("M138 110V156M133 110h10M133 156h10", "red"),
        word("?", 118, 140, "r"),
      ),
    ],
  },
  "eight-readings": {
    description:
      "Eight readings of one length piled up as dots between 17.7 and 18.1 cm. A line marks their mean at 17.9 cm.",
    panels: [heap()],
  },
  "six-lengths": {
    description:
      "Six readings as dots, length against mass, with both axes starting at zero. The dots lie along a straight line that would meet the side well above zero, at about 12 cm.",
    panels: [graph()],
  },
  "what-is-left": {
    description:
      "Two graphs with a straight line through six dots, and below each the distance of every dot from its line. For the spring the distances are small and jump about zero. For a rubber band they form an arch: below the line at both ends and above it in the middle.",
    wide: true,
    panels: [left("a spring", SPRING), left("a rubber band", BAND)],
  },
}
