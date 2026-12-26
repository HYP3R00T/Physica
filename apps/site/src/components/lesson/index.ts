import Answer from "./Answer.astro"
import Cite from "./Cite.astro"
import Control from "./Control.astro"
import Figure from "./Figure.astro"
import Guess from "./Guess.astro"
import LeftOpen from "./LeftOpen.astro"
import Part from "./Part.astro"
import Step from "./Step.astro"
import Value from "./Value.astro"

/** Everything a lesson can use without importing it. The rules for each are in packages/content/src/lesson. */
export const components = { Answer, Cite, Control, Figure, Guess, LeftOpen, Part, Step, Value }
