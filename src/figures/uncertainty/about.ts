import type { About } from "../kit/types.ts"
import { choices, slider } from "../kit/words.ts"

export const uncertainty: About = {
  title: "Forty people time a rolling ball",
  views: {
    spread: {
      title: "Forty people time the same ball",
      note: "These forty times are made up by the page.",
      description:
        "Forty dots pile up over a line of times. One slider spreads them out. Another moves them all the same way. A mark shows their mean, and the true value can be shown or hidden.",
    },
  },
  controls: {
    shake: slider("How much they differ from each other", 0.01, 0.12, 0.01, " s"),
    late: slider("How late everyone presses at the second post", 0, 0.3, 0.01, " s"),
    truth: choices("The true time.", "Hidden", "Shown"),
  },
  readouts: { off: "How the mean compares with the true time" },
  parts: {},
}
