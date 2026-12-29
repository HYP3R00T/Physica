import type { About } from "../kit/types.ts"
import { button, slider } from "../kit/words.ts"

export const data: About = {
  title: "A spring and some weights",
  views: {
    fit: {
      title: "A straight line through the readings",
      note: "The readings in this note are made up by the page.",
      description:
        "The six dots, and a line that the reader can tilt and lift. A short stick joins each dot to the line. The sum of the squares of the sticks falls as the line gets closer.",
    },
  },
  controls: {
    slope: slider("Slope", 0, 0.08, 0.001, " cm/g"),
    lift: slider("Length where the line starts", 8, 16, 0.1, " cm"),
    best: button("Show the best line"),
  },
  readouts: {
    slope: "The slope of the line",
    lift: "Where the line meets the axis",
    squares: "The sum of the squares, and how it compares with the best",
  },
  parts: {},
}
