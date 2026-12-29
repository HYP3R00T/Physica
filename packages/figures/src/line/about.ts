import type { About } from "../kit/types.ts"
import { button, choices, slider } from "../kit/words.ts"

export const line: About = {
  title: "The line you draw",
  views: {
    draw: {
      title: "A space to draw in",
      note: "",
      description:
        "An empty space with one red line in it. The reader can draw another with a finger or the mouse, and every number in this note then follows that line.",
    },
    ask: {
      title: "One line, and ways to find out about it",
      note: "",
      description: "The reader's line, with whichever measurement they choose shown on it.",
    },
    walk: {
      title: "Dividers walked along the line",
      note: "",
      description:
        "Straight steps of equal length walk along the line from end to end. A graph below shows the length found with each size of step. It levels off as the steps get small.",
    },
    clock: {
      title: "The line, drawn again at its own speed",
      note: "",
      description:
        "A pen retraces the line at the speed it was drawn, leaving a dot at equal times. A graph below shows the distance covered against time, with a dashed straight line from its start to its end.",
    },
    arrow: {
      title: "From start to end",
      note: "",
      description:
        "An arrow goes straight from the start of the line to its end. Two dashed lines show how far that is sideways and how far up. The reader can turn the whole drawing.",
    },
    cut: {
      title: "The line in two pieces",
      note: "",
      description:
        "The line is cut at a point the reader can move. Two arrows, one for each piece, lead tip to tail from the start to the end. A third arrow goes straight there.",
    },
    tasks: {
      title: "A space to draw in, with the arrow",
      note: "",
      description: "The space to draw in, with the arrow from start to end of whatever is drawn.",
    },
  },
  controls: {
    another: button("Use a ready-made line"),
    ask: choices(
      "Pick one, and see how you would find out.",
      "How long it is",
      "How long it took to draw",
      "Where it ends, seen from where it began",
      "How graceful it is",
    ),
    step: slider("Size of the step", 0.3, 5, 0.1, " cm"),
    moment: slider("Time", 0, 100, 0.5),
    turn: slider("Turn the drawing", -180, 180, 5, "°"),
    cut: slider("Where to cut", 5, 95, 1),
  },
  readouts: {
    another: "What the button does",
    answer: "How the reader would find that out, and what it comes to for this line",
    walked: "How many steps it took, and what they come to",
    moment: "Time since the pen went down",
    cut: "Where the cut is",
    s: "Length of the line in centimetres",
    t: "Time it took to draw in seconds",
    v: "Average speed in centimetres per second",
    x: "How far the end is to the right of the start, in centimetres",
    y: "How far the end is above the start, in centimetres",
    r: "Straight distance from start to end, in centimetres",
    arrows: "Lengths of the two arrows, added",
    pieces: "Lengths of the two pieces of line, added",
  },
  parts: { first: "The first arrow", second: "The second arrow", way: "The arrow from start to end" },
  tasks: {
    loop: "Draw in the space to try",
    straight: "Draw in the space to try",
  },
}
