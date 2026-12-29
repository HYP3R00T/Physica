import type { About } from "../kit/types.ts"

// A description says what is drawn and what the reader can do. It must not give away what a lesson is about to ask.
export const pendulum: About = {
  title: "Pendulum",
  views: {
    swings: {
      title: "Two identical swings",
      note: "Ropes 2.5 m to the middle of each rider",
      description:
        "Two identical swings hang side by side from one beam. An 80 kg adult sits on one and a 30 kg child on the other, both held back at the same small angle. Release lets both go at once, and a counter shows the full swings.",
    },
    model: {
      title: "The simple pendulum",
      note: "What is left when the picture is stripped down",
      description:
        "The adult's swing fades. In its place is a single red point on a line. The line runs from the pivot on the beam to the point, and its length is marked ℓ.",
    },
    angles: {
      title: "Same length, different angle",
      note: "Both 1 m long, let go together",
      description:
        "Two pendulums of the same length, 1 m, hang from one beam. The left one is held back at 8 degrees and the right one at 16 degrees. Release lets both go at once, and a counter under each shows its full swings.",
    },
    lengths: {
      title: "Same angle, different length",
      note: "Drawn to scale, let go together",
      description:
        "Two pendulums hang from one beam, held back at the same angle. The left one is 1 m long. The right one starts at 4 m and the reader can change it. Release lets both go at once, and a counter under each shows its full swings.",
    },
    paper: {
      title: "A pendulum that draws",
      note: "The paper slides at a steady speed",
      description:
        "A pendulum swings from side to side above a strip of paper that slides away from it at a steady speed. A pen under the bob leaves a red line on the paper. Drag to walk around it.",
    },
    graph: {
      title: "The same thing from above",
      note: "One paper line for each quarter second",
      description:
        "The same pendulum and paper seen from straight above. The red line is now a graph: time runs along the paper and the bob's sideways position runs across it. The distance between two neighbouring peaks is marked T.",
    },
    formula: {
      title: "The rule, in the picture",
      note: "Arrow shows the direction of gravity",
      description:
        "The pendulum and its paper again, with three things marked: the length ℓ from the pivot to the bob, the period T between two peaks of the red line, and an arrow for g, the strength of gravity, pointing down.",
    },
    limits: {
      title: "The rule against the real swing",
      note: "Solid: the real swing. Dashed: the rule",
      description:
        "The graph from above, with a second, dashed line for a pendulum that follows the rule exactly. Both start together. The reader sets the starting angle, and at large angles the solid line falls further behind the dashed one with every swing.",
    },
    "limits-object": {
      title: "The rule against the real swing",
      note: "Solid: the real swing. Dashed: the rule",
      description: "The same comparison seen from the side, with the pendulum swinging above the paper.",
    },
    moon: {
      title: "The two swings again",
      note: "Choose where they hang",
      description:
        "The two swings from the start of the lesson, with a choice between the gravity of the Moon and of Earth. Release lets both riders go at once.",
    },
  },
  controls: {
    longer: { label: "Length of the right-hand pendulum", min: 0.25, max: 4, step: 0.25, unit: " m" },
    length: { label: "Length of the pendulum", min: 0.25, max: 1, step: 0.05, unit: " m" },
    angle: { label: "Starting angle", min: 5, max: 90, step: 1, unit: "°" },
    gravity: {
      label: "Where the swings are",
      min: 1.62,
      max: 9.81,
      step: 0.01,
      unit: " m/s²",
      options: [
        { label: "Moon", value: 1.62 },
        { label: "Earth", value: 9.81 },
      ],
    },
  },
  readouts: {
    period: "Period of the real swing",
    rule: "Period from the rule",
    late: "How much longer the real swing takes",
  },
  parts: {
    adult: "The adult and their swing",
    child: "The child and their swing",
    bob: "The weight, or the point that stands for it",
    pivot: "The point the pendulum hangs from",
    string: "The string",
    paper: "The sliding paper",
    curve: "The red line drawn on the paper",
    rule: "The dashed line that follows the rule",
    length: "The length ℓ",
    period: "The period T, between two peaks",
    gravity: "The arrow for g",
    one: "The left-hand pendulum",
    other: "The right-hand pendulum",
  },
}
