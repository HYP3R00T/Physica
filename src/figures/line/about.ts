import type { About } from "../kit/types.ts"
import { slider } from "../kit/words.ts"

export const line: About = {
  title: "Dividers walked along a line",
  views: {
    walk: {
      title: "Dividers walked along the line",
      note: "",
      description:
        "Straight steps of equal length walk along a bent line from end to end. A graph beside it shows the length found with each size of step. It jumps about for wide steps and settles at 10 cm as they get small.",
    },
  },
  controls: { step: slider("Size of the step", 0.3, 5, 0.1, " cm") },
  readouts: { walked: "How many steps it took, and what they come to" },
  parts: {},
}
