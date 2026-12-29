// Astro lists the headings of a page as bare letters, in which E = mc² reads E=mc2. Where a heading holds an equation,
// this keeps the words of every heading with $…$, for the list of contents to draw.
import { hasClass, textOf } from "./hast.mjs"

const wordsOf = (node) => {
  if (hasClass(node, "math-inline")) return `$${textOf(node)}$`
  if (node.type === "text") return node.value.replaceAll("$", "\\$")
  return (node.children ?? []).map(wordsOf).join("")
}

export default function rehypeHeadingWords() {
  return (tree, file) => {
    const words = []
    let equations = false
    const walk = (node, inside) => {
      const heading = inside || /^h[1-6]$/.test(node.tagName ?? "")
      if (heading && !inside) words.push(wordsOf(node))
      if (heading && hasClass(node, "math-inline")) equations = true
      for (const child of node.children ?? []) walk(child, heading)
    }
    walk(tree, false)
    if (equations && file.data.astro?.frontmatter) file.data.astro.frontmatter.headingWords = words
  }
}
