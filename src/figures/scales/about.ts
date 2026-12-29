import type { About } from "../kit/types.ts"
import { slider } from "../kit/words.ts"

export const scales: About = {
  title: "From an atom to the Sun",
  views: {
    ruler: {
      title: "Two rulers for the same things",
      note: "Sizes are across, rounded to the nearest power of ten.",
      description:
        "On an ordinary ruler from zero to the size of the Sun, everything except the Sun and the Earth is squeezed onto zero. On a ruler where each step is ten times the last, an atom, a sheet of paper, you, a mountain, the Earth and the Sun all have room.",
    },
  },
  controls: { bend: slider("Bend the ruler", 0, 100, 1, "%") },
  readouts: { bend: "How far the ruler has changed" },
  parts: {},
}
