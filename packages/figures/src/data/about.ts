import type { About } from "../kit/types.ts"
import { button, choices, slider } from "../kit/words.ts"

export const data: About = {
  title: "A spring and some weights",
  views: {
    spring: {
      title: "A weight on a spring, beside a ruler",
      note: "The readings in this note are made up by the page.",
      description:
        "A spring hangs beside a ruler with a weight on its end. The heavier the weight, the longer the spring. The reader chooses the weight and writes down the reading.",
    },
    repeat: {
      title: "The same weight, measured again and again",
      note: "The readings in this note are made up by the page.",
      description:
        "Readings of one length pile up as dots over a short piece of the ruler. They differ by about a millimetre. A mark shows their mean, and a band shows how far they spread.",
    },
    graph: {
      title: "The readings as a graph",
      note: "The readings in this note are made up by the page.",
      description:
        "Six readings as dots, length against mass. With the axes fitted closely to the readings the dots fill the space. With the axes starting at zero, the line of dots points at a length of 12 cm where no weight hangs.",
    },
    fit: {
      title: "A straight line through the readings",
      note: "The readings in this note are made up by the page.",
      description:
        "The six dots, and a line that the reader can tilt and lift. A short stick joins each dot to the line. The sum of the squares of the sticks falls as the line gets closer.",
    },
    read: {
      title: "Reading a new length from the line",
      note: "The readings in this note are made up by the page.",
      description:
        "The best line through the readings. The reader chooses a mass that was never hung, and two dashed lines lead from it up to the line and across to a length.",
    },
    left: {
      title: "What is left when the line is taken away",
      note: "The readings in this note are made up by the page.",
      description:
        "The readings and their best line above, and the distance of every dot from the line below, drawn larger. For the spring these jump about zero without a pattern. For a rubber band they form an arch.",
    },
  },
  controls: {
    mass: slider("Weight on the spring", 50, 300, 50, " g"),
    write: button("Write down the length"),
    again: button("Measure it again"),
    axes: choices("The axes", "fit the readings closely", "start at zero"),
    slope: slider("Slope", 0, 0.08, 0.001, " cm/g"),
    lift: slider("Where the line starts", 8, 16, 0.1, " cm"),
    best: button("Find the best line for me"),
    ask: slider("A mass you never hung", 0, 400, 5, " g"),
    thing: choices("What hangs there", "the spring", "a rubber band"),
  },
  readouts: {
    write: "What the button does",
    note: "What has been written down",
    again: "What the button does",
    count: "How many readings there are",
    mean: "Their mean, in centimetres",
    spread: "How far they spread either way, in centimetres",
    last: "The last reading",
    slope: "The slope of the line",
    lift: "Where the line meets the axis",
    squares: "The sum of the squares, and how it compares with the best",
    asked: "The length that the line gives",
    inside: "Whether the mass lies among the readings",
    pattern: "What the distances from the line look like",
  },
  parts: { sticks: "The sticks", line: "The line" },
  tasks: { close: "Move the two sliders to try" },
}
