// Turns LaTeX into MathML, which browsers draw without any script. Runs after rehype-equation-references.
import { fromHtml } from "hast-util-from-html"
import temml from "temml"
import { classesOf, displayMathIn, hasClass, textOf } from "./hast.mjs"

export default function rehypeMath() {
  return (tree, file) => {
    const render = (node, displayMode, numberedRows) => {
      try {
        // The annotation keeps the LaTeX in the page, for copying and for saved checklists. Its wrapper would stop
        // numbered rows from filling the line, so those go without.
        const options = { displayMode, annotate: !numberedRows, throwOnError: true }
        const html = temml.renderToString(textOf(node), options)
        return fromHtml(html, { fragment: true }).children[0]
      } catch (error) {
        return file.fail(`Can't read this equation: ${error.message}`, node.position)
      }
    }

    // Aligned rows carry their own numbers, so each number becomes the target of links to its row.
    const addTargets = (math, rows) => {
      const remaining = new Map(rows.map((row) => [`(${row.number})`, row]))
      const visit = (node) => {
        const row = hasClass(node, "tml-tag") && remaining.get(textOf(node))
        if (row) {
          if (row.label) node.properties.id = row.label
          node.properties.dataEquationNumber = String(row.number)
          node.properties.className = [...classesOf(node), "equation-row-target"]
          remaining.delete(`(${row.number})`)
        }
        for (const child of node.children ?? []) visit(child)
      }
      visit(math)
      if (remaining.size) file.fail("Could not attach a reference target to an aligned equation")
    }

    const walk = (node, rows) => {
      for (const [index, child] of (node.children ?? []).entries()) {
        const display = displayMathIn(child)
        if (display || hasClass(child, "math-inline")) {
          const math = render(display ?? child, Boolean(display), Boolean(rows?.length))
          if (rows?.length) addTargets(math, rows)
          node.children[index] = math
        } else {
          walk(child, child.data?.equationRows ?? rows)
        }
      }
    }
    walk(tree)
  }
}
