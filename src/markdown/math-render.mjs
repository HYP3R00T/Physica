// One equation: LaTeX in, and a MathML tree out or an error in words an author can act on.
import { fromHtml } from "hast-util-from-html"
import temml from "temml"
import { classesOf } from "./hast.mjs"
import { mathMacros } from "./math-macros.mjs"
import { repairMath } from "./math-markup.mjs"
import { checkColours, holdColours, withoutColour } from "./term-colours.mjs"

/** Temml's words, without the lines it draws under letters, which stop a reader from searching for the text. */
const reasonOf = (error, source) => {
  const said = error.message.replaceAll("\u0332", "").trim()
  if (!Number.isInteger(error.position)) return said
  const reason = said
    .replace(/\s*at (?:position \d+|end of input):[\s\S]*$/, "")
    .replace(/^Unsupported function name: (.*)$/, "there is no command $1")
    .replace(/^No such environment: (.*)$/, "there is no environment $1")
  const line = source.slice(source.lastIndexOf("\n", error.position - 1) + 1).split("\n", 1)[0]
  return `${reason}, in: ${line.trim()}`
}

/** \\live{name} is a number that the figure beside the text keeps up to date. */
const markLive = (node) => {
  const [name] = classesOf(node).filter((name) => name.startsWith("live-"))
  if (name) node.properties = { dataValue: name.slice("live-".length) }
  for (const child of node.children ?? []) markLive(child)
}

/** `latex` is what the author wrote, where `source` is no longer quite that. */
export function renderMath(source, displayMode = false, latex = source) {
  try {
    checkColours(source)
    const live = holdColours(source).replace(/\\live\{([\w-]+)\}/g, "\\class{live-$1}{0}")
    const html = temml.renderToString(live, {
      displayMode,
      // Lets an equation in a sentence break after an operator, as TeX does, where a screen is narrower than it.
      wrap: "tex",
      throwOnError: true,
      macros: mathMacros(),
      trust: ({ command }) => command === "\\class",
    })
    // What Temml can't read inside some commands it prints in this red instead of stopping.
    if (html.includes("#b22222")) throw new Error(`a command in it is unknown, in: ${source.trim()}`)
    const math = repairMath(fromHtml(html, { fragment: true }).children[0])
    markLive(math)
    // For copying, for saved checklists and for anyone who reads the page as code.
    math.properties.dataLatex = withoutColour(latex).trim()
    return math
  } catch (error) {
    const mistake = new Error(`Can't read this equation: ${reasonOf(error, source)}`)
    mistake.linesDown = source.slice(0, error.position ?? 0).split("\n").length - 1
    throw mistake
  }
}
