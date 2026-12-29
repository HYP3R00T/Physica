// Turns LaTeX into MathML, which browsers draw without any script. Runs after rehype-equation-references.
import { classesOf, displayMathIn, hasClass, textOf } from "./hast.mjs"
import { renderMath } from "./math-render.mjs"
import { wordsToText } from "./words.ts"

/** Keeps an opening bracket and a full stop on the line of the equation they touch, which browsers don't do. */
function tieToEquations(node) {
  const children = node.children ?? []
  const isText = (child) => child?.type === "text"
  for (let index = 0; index < children.length; index++) {
    const math = children[index]
    if (math.tagName !== "math" || math.properties.display === "block") continue
    const [before, after] = [children[index - 1], children[index + 1]]
    const opening = (isText(before) && before.value.match(/[([“‘]+$/)?.[0]) || ""
    const closing = (isText(after) && after.value.match(/^[,.;:!?)\]”’]+/)?.[0]) || ""
    if (!opening && !closing) continue
    if (opening) before.value = before.value.slice(0, -opening.length)
    if (closing) after.value = after.value.slice(closing.length)
    const parts = [{ type: "text", value: opening }, math, { type: "text", value: closing }]
    children[index] = {
      type: "element",
      tagName: "span",
      properties: { className: ["equation-tied"] },
      children: parts.filter((part) => part.value !== ""),
    }
  }
}

export default function rehypeMath() {
  return (tree, file) => {
    const render = (node, displayMode, latex, at) => {
      try {
        return renderMath(textOf(node), displayMode, latex)
      } catch (error) {
        const first = Number(node.properties.dataLine)
        return file.fail(error.message, first ? { line: first + error.linesDown, column: 1 } : at)
      }
    }

    // Aligned rows carry their own numbers, so each number becomes the target of links to its row.
    const addTargets = (math, rows) => {
      const remaining = [...rows]
      const visit = (node) => {
        const row = hasClass(node, "tml-tag") && remaining[0]
        if (row) {
          remaining.shift()
          if (row.label) node.properties.id = row.label
          node.properties.dataEquationNumber = wordsToText(row.shown)
          node.properties.className = [...classesOf(node), "equation-row-target"]
        }
        for (const child of node.children ?? []) visit(child)
      }
      visit(math)
      if (remaining.length) file.fail("Could not attach a reference target to an aligned equation")
    }

    const walk = (node) => {
      for (const [index, child] of (node.children ?? []).entries()) {
        const display = displayMathIn(child)
        if (display || hasClass(child, "math-inline")) {
          const source = display ?? child
          const { latex, rows } = source.data ?? {}
          const math = render(source, Boolean(display), latex ?? textOf(source), child.position)
          if (rows?.length) addTargets(math, rows)
          node.children[index] = math
        } else walk(child)
      }
      tieToEquations(node)
    }
    walk(tree)
  }
}
