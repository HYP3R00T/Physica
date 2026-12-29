import type { About } from "../kit/types.ts"
import { slider } from "../kit/words.ts"

export const units: About = {
  title: "One line, many units",
  views: {
    thumbs: {
      title: "The same line, measured with two thumbs",
      note: "",
      description:
        "A red line with thumbs laid end to end along both sides of it. Five of your thumbs fit along it, or six of your friend's, whose thumbs are smaller.",
    },
    unit: {
      title: "The same line, measured with a unit of any size",
      note: "",
      description:
        "Blocks of equal size lie along the red line. The reader changes the size of a block, and the number that fit changes with it while the line stays as it is.",
    },
    light: {
      title: "A flash of light crossing a metre",
      note: "",
      description:
        "The red line is one metre long. A flash of light travels along it. After 3.34 billionths of a second it reaches the end.",
    },
    mars: {
      title: "Where the spacecraft should have passed, and where it did",
      note: "Heights are to scale. The curve of the planet isn't.",
      description:
        "Two paths bend past the surface of Mars. The planned one, dashed, passes 226 km above it. The red one passes about 57 km above it.",
    },
    square: {
      title: "One square metre, cut into smaller squares",
      note: "",
      description:
        "A square with sides of one metre. The reader chooses how many pieces each side is cut into, and the square divides into that many rows of that many tiles.",
    },
    wheel: {
      title: "The same turn on a small wheel and a big one",
      note: "",
      description:
        "Two wheels share a centre, one twice as wide as the other. Turning them by the same angle marks an arc on each. The arc on the big wheel is twice as long, but arc divided by radius is the same.",
    },
    powers: {
      title: "Moving the decimal point",
      note: "",
      description:
        "A length written out in full, with a line of prefixes below it from nano to giga. Moving along the line shifts the decimal point.",
    },
  },
  controls: {
    size: slider("Size of the unit", 1, 6, 1, " cm"),
    time: slider("Time since the flash", 0, 4, 0.02),
    cuts: slider("Pieces along each side", 1, 100, 1),
    turn: slider("Turn the wheels", 0.1, 6.2, 0.1),
    power: slider("Power of ten", -9, 9, 1),
  },
  readouts: {
    number: "How many units fit along the line",
    unit: "Size of the unit in centimetres",
    time: "Time since the flash, in nanoseconds",
    gone: "How far the light has gone",
    tiles: "How many tiles there are",
    tile: "Size of one tile",
    turn: "Size of the turn",
    small: "Arc on the small wheel in centimetres",
    big: "Arc on the big wheel in centimetres",
    angle: "Arc divided by radius",
    power: "The power of ten",
    full: "The length written out in full",
    science: "The length in scientific notation",
    prefix: "The length with a prefix",
  },
  parts: { yours: "Your thumbs", theirs: "Your friend's thumbs" },
  tasks: { far: "Move the slider to try" },
}
