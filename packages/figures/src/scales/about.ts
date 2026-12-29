import type { About } from "../kit/types.ts"
import { choices, slider } from "../kit/words.ts"

export const scales: About = {
  title: "From an atom to the Sun",
  views: {
    guess: {
      title: "An atom, you and the Sun",
      note: "",
      description: "Three names stand on a bare line: an atom on the left, you, and the Sun on the right.",
    },
    ruler: {
      title: "Two rulers for the same things",
      note: "Sizes are across, rounded to the nearest power of ten.",
      description:
        "On an ordinary ruler from zero to the size of the Sun, everything except the Sun and the Earth is squeezed onto zero. On a ruler where each step is ten times the last, an atom, a sheet of paper, you, a mountain, the Earth and the Sun all have room.",
    },
    kinds: {
      title: "Lengths, times and masses in steps of ten",
      note: "Rounded to the nearest power of ten.",
      description:
        "A ruler of powers of ten with things on it. The reader chooses lengths, times or masses. Lengths run from an atom to the Sun, times from light crossing an atom to the age of the universe, masses from an electron to the Sun.",
    },
    breaths: {
      title: "How many breaths in a life",
      note: "",
      description:
        "Three arrows lie tip to tail on a ruler of powers of ten: breaths in a minute, minutes in a year, years in a life. Where the last one ends is the number of breaths in a life, a little under a thousand million.",
    },
    giant: {
      title: "The same person, made larger",
      note: "",
      description:
        "A person and a copy of them that is k times as tall. Bars show how the copy's weight, the area of its bones and the load on each bit of bone grow. Weight grows as k times k times k, bone only as k times k.",
    },
    air: {
      title: "One breath, and all the air there is",
      note: "",
      description:
        "Two arrows of the same length on a ruler of powers of ten. One is the number of molecules in a breath. The other is the number of breaths in the whole air.",
    },
  },
  controls: {
    guess: choices("In steps of ten, you are closer in size to", "an atom", "the Sun", "about the same"),
    bend: slider("Bend the ruler", 0, 100, 1, "%"),
    kind: choices("What to compare", "Lengths", "Times", "Masses"),
    pace: slider("Breaths in a minute", 5, 40, 1),
    years: slider("Years in a life", 40, 120, 5),
    k: slider("Times as tall", 1, 12, 0.5),
  },
  readouts: {
    guessed: "What the ruler says about the guess",
    bend: "How far the ruler has changed",
    range: "How far apart the ends are",
    breaths: "Number of breaths in a life",
    power: "The nearest power of ten",
    weight: "How many times as heavy",
    bone: "How many times as much bone area",
    load: "How many times the load on each bit of bone",
  },
  parts: { pace: "Breaths in a minute", year: "Minutes in a year", life: "Years in a life" },
}
