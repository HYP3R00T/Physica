import Answer from "./Answer.astro"
import Check from "./Check.astro"
import Cite from "./Cite.astro"
import Control from "./Control.astro"
import Figure from "./Figure.astro"
import Guess from "./Guess.astro"
import LeftOpen from "./LeftOpen.astro"
import Part from "./Part.astro"
import Say from "./Say.astro"
import Step from "./Step.astro"
import Task from "./Task.astro"
import Value from "./Value.astro"

/** Everything a note can use without importing it. The rules for each are in packages/content/src/note. */
export const components = { Answer, Check, Cite, Control, Figure, Guess, LeftOpen, Part, Say, Step, Task, Value }
