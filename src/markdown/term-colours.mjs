// The colours that tie a term of an equation to the words about it: \blue{x} in LaTeX and <Term color="blue"> around words.
// How each looks is in tokens.css.
export const COLOURS = ["blue", "plum", "red"]
/** What an author may try instead. LaTeX has no such commands, so naming the right ones helps more than its own error. */
const OTHERS = [
  "green",
  "orange",
  "purple",
  "violet",
  "teal",
  "cyan",
  "magenta",
  "yellow",
  "brown",
  "pink",
  "gray",
  "grey",
]

const list = `${COLOURS.map((colour) => `\\${colour}{…}`)
  .join(", ")
  .replace(/, (?=[^,]*$)/, " or ")}`
const mistake = (written) => {
  throw new Error(`${written} is no colour for a term. Use ${list}`)
}

export const colourMacros = Object.fromEntries([
  ...COLOURS.map((colour) => [`\\${colour}`, ({ arg }) => `\\class{in-${colour}}{${arg()}}`]),
  ...OTHERS.map((colour) => [`\\${colour}`, () => mistake(`\\${colour}`)]),
])

/** \textcolor and \color would bring in colours that the page doesn't have. */
export const checkColours = (latex) => {
  const [, command, colour] =
    latex.match(/\\(textcolor|color)\s*(?:\[[^\]]*\]\s*)?\{\s*(?!red\s*\}|#ff0000)([^}]*)\}/i) ?? []
  if (command) mistake(`\\${command}{${colour}}`)
}

const COMMAND = String.raw`\\(?:${COLOURS.join("|")})s*{`

/** Where the brace that opens at `open` closes. */
const closing = (latex, open) => {
  let close = open
  for (let depth = 0; close < latex.length; close += 1) {
    if (latex[close] === "\\") close += 1
    else if (latex[close] === "{") depth += 1
    else if (latex[close] === "}" && --depth === 0) break
  }
  return close
}

/** x_\blue{ab} as x_{\blue{ab}}, which is what an author means and the only one Temml reads. */
export const holdColours = (latex) => {
  const found = new RegExp(`(?:[\\^_]|\\\\sqrt)\\s*(?=${COMMAND})`).exec(latex)
  if (!found) return latex
  const start = found.index + found[0].length
  const close = closing(latex, latex.indexOf("{", start))
  return `${latex.slice(0, start)}{${holdColours(latex.slice(start, close + 1))}}${holdColours(latex.slice(close + 1))}`
}

/** \blue{x} as x: the colour is for the page, and other programs don't know the command. */
export const withoutColour = (latex) => {
  const start = latex.search(new RegExp(COMMAND))
  if (start < 0) return latex
  const open = latex.indexOf("{", start)
  const close = closing(latex, open)
  const before = latex.slice(0, start)
  const inside = latex.slice(open + 1, close)
  // \Delta\blue{x} must not become \Deltax, and in x_\blue{ab} or \sqrt\blue{ab} the braces hold the term together.
  const kept = /(?:[\^_]|\\[a-zA-Z]+)\s*$/.test(before) ? `{${inside}}` : inside
  return withoutColour(before + kept + latex.slice(close + 1))
}
