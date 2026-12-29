import type { About } from "../kit/types.ts"
import { button, choices, slider } from "../kit/words.ts"

export const uncertainty: About = {
  title: "Timing a rolling ball",
  views: {
    time: {
      title: "A ball rolling past two posts",
      note: "",
      description:
        "A ball rolls along a track past two posts. The reader presses as it passes each one. Every time they measure is marked on a line below, and the marks don't fall in the same place.",
    },
    clock: {
      title: "The same times, read from a coarser clock",
      note: "",
      description:
        "The measured times on a line, each drawn as wide as the smallest step the clock can show. With a clock that shows only whole seconds, every reading is the same wide block.",
    },
    spread: {
      title: "Forty people time the same ball",
      note: "These forty times are made up by the page.",
      description:
        "Forty dots pile up over a line of times. One slider spreads them out. Another moves them all the same way. A mark shows their mean, and the true value can be shown or hidden.",
    },
    size: {
      title: "The same uncertainty on a short thing and a long one",
      note: "",
      description:
        "A red bar whose end is uncertain by one millimetre either way. On a short bar that is a large share of the whole. On a long bar it can hardly be seen.",
    },
    digits: {
      title: "Which digits mean something",
      note: "",
      description:
        "The number 1.2437 in large print. Digits smaller than the uncertainty fade, and a line below shows the range that the true value may lie in.",
    },
    combine: {
      title: "A speed from two uncertain measurements",
      note: "",
      description:
        "A graph of distance against time with a box where the measurement lies. The box is as wide as the uncertainty of the time and as high as that of the distance. The steepest and flattest lines from zero through the box show the range of the speed.",
    },
  },
  controls: {
    tap: button("Roll the ball"),
    clock: choices("Which clock?", "Whole seconds", "Tenths", "Hundredths"),
    shake: slider("How much they differ from each other", 0.01, 0.12, 0.01, " s"),
    late: slider("How late everyone presses at the second post", 0, 0.3, 0.01, " s"),
    truth: choices("The true time.", "Hidden", "Shown"),
    long: slider("Length of the thing", 1, 100, 1, " cm"),
    doubt: choices("Uncertainty", "0.3 s", "0.03 s", "0.003 s"),
    far: slider("Uncertainty of the distance", 0, 0.3, 0.01, " m"),
    slow: slider("Uncertainty of the time", 0, 0.3, 0.01, " s"),
  },
  readouts: {
    tap: "What the button does now",
    times: "The times measured so far",
    read: "What this clock shows for them",
    mean: "Mean of the forty times",
    off: "How the mean compares with the true time",
    share: "The uncertainty as a share of the length",
    whole: "The length in centimetres",
    rounded: "The number, rounded to match its uncertainty",
    dshare: "Uncertainty of the distance as a percentage",
    tshare: "Uncertainty of the time as a percentage",
    vshare: "Uncertainty of the speed as a percentage, by adding",
    speed: "The speed and its uncertainty",
    range: "Slowest and fastest speed that the box allows",
  },
  parts: {},
  tasks: { fooled: "Move the sliders to try" },
}
