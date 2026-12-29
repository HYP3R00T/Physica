import type { About } from "../kit/types.ts"
import { button, choices, slider } from "../kit/words.ts"

const RULES = ["√(2h ÷ g)", "√(2g ÷ h)", "2h ÷ g"]

export const dimensions: About = {
  title: "What a stone's fall is made of",
  views: {
    fall: {
      title: "A stone dropped from a ledge",
      note: "",
      description: "A stone falls from a ledge to the ground. A red line marks the height h of the ledge.",
    },
    grow: {
      title: "A line, a square and a cube, measured with a smaller unit",
      note: "",
      description:
        "A line, a square and a cube are filled with units. When the unit is made k times smaller, the line holds k times as many, the square k times k, and the cube k times k times k.",
    },
    bars: {
      title: "What a quantity is made of",
      note: "",
      description:
        "Three columns, for mass, length and time. A bar goes up for each power that multiplies and down for each that divides.",
    },
    balance: {
      title: "The two sides of a rule",
      note: "",
      description:
        "Three columns, for mass, length and time. In each, one bar shows what the right side of the rule is made of and an outline shows what the left side, a time, is made of. Only one rule fits.",
    },
    build: {
      title: "Building a time out of h, g and m",
      note: "",
      description:
        "Three columns, for mass, length and time. The reader sets a power for the height, for g and for the mass, and the bars show what the product is made of. An outline marks a pure time.",
    },
    graph: {
      title: "Times against the rule",
      note: "The dots are worked out for a fall without air. They aren't readings.",
      description:
        "A graph of the time of fall against the square root of h over g. The dots lie on a straight line through zero. Its slope is 1.41, which the reader can find by turning a line until it fits.",
    },
  },
  controls: {
    drop: button("Drop the stone"),
    rule: choices("Pick a rule to test.", ...RULES),
    finer: slider("Make the unit this many times smaller", 1, 6, 1),
    what: choices("Pick a quantity.", "Speed", "Acceleration", "Force", "Energy", "Pressure", "Angle"),
    h: slider("Power of the height h", -1, 1, 0.5),
    g: slider("Power of g", -1, 1, 0.5),
    m: slider("Power of the mass m", -1, 1, 0.5),
    slope: slider("Slope of your line", 0.4, 2.4, 0.02),
  },
  readouts: {
    drop: "What the button does",
    line: "How many units fit along the line",
    square: "How many fit in the square",
    cube: "How many fit in the cube",
    made: "What the quantity is made of",
    verdict: "What the rule gives, and whether it can be a time",
    build: "What the product is made of",
    slope: "The slope",
    fits: "How well the line fits",
  },
  parts: {},
  tasks: {
    time: "Move the three sliders to try",
    slope: "Move the slider to try",
  },
}
