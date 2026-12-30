// Writes a note as plain Markdown for agents, screen readers and anyone who wants the words alone. Equations stay
// as LaTeX, and each figure becomes a description of what it shows.
import type { Root } from "mdast"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import remarkStringify from "remark-stringify"
import { unified } from "unified"
import remarkEquations from "../../markdown/remark-equations.mjs"
import { withoutColour } from "../../markdown/term-colours.mjs"
import type { NoteData as WholeNote } from "../../schemas.ts"
import { attributesOf, prepareNote } from "./check.ts"
import { type Drawings, type Figures, list, type Node } from "./list.ts"
import { replaceReferences } from "./sources.ts"

type NoteData = Pick<WholeNote, "title" | "description" | "figure" | "reviewed">

const reader = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkEquations).use(remarkMdx)
const writer = unified()
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkEquations)
  .use(remarkStringify, { bullet: "-", rule: "-" })

type Tell = (message: string, node: Node) => void
const convert = (nodes: Node[], figures: Figures, drawings: Drawings, fail: Tell): Node[] =>
  nodes.flatMap((node) => {
    const children = node.children && convert(node.children, figures, drawings, fail)
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      const component = list[node.name]
      return component ? component.text(attributesOf(node), children, figures, drawings) : children
    }
    if (node.type === "mdxjsEsm") fail("A note can't import code. Make the component one that every note has", node)
    if (node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") {
      if (!/^\s*\/\*[\s\S]*\*\/\s*$/.test(node.value)) fail("A note can't hold code in braces", node)
      return []
    }
    // A number that moves with the figure has a name in place of its value.
    if (node.type === "math" || node.type === "inlineMath") {
      return [{ ...node, value: withoutColour(node.value).replace(/\\live\{([\w-]+)\}/g, "\\text{[$1]}") }]
    }
    return [children ? { ...node, children } : node]
  })

/** `body` is the note's MDX without its frontmatter. */
export function noteText(data: NoteData, body: string, figures: Figures, drawings: Drawings): string {
  const fail = (message: string, node: Node) => {
    const line = node.position ? ` (line ${node.position.start.line} after the frontmatter)` : ""
    throw new Error(`${data.title}: ${message}${line}`)
  }
  const tree = reader.parse(body)
  const sources = prepareNote(tree, data, figures, drawings, fail)
  replaceReferences(tree, ({ number }) => ({ type: "text", value: `[${number}]` }))
  const write = (children: Node[]) => writer.stringify({ type: "root", children } as Root)
  const items = sources.map(({ inside }) => ({ type: "listItem", spread: false, children: inside }))
  const parts = [
    `# ${data.title}\n`,
    `${data.description}\n`,
    data.reviewed ? "" : "This is a draft. Nobody has checked its physics yet.\n",
    write(convert(tree.children, figures, drawings, fail)),
    items.length ? `## Sources\n\n${write([{ type: "list", ordered: true, spread: false, children: items }])}` : "",
  ]
  return `${parts.filter(Boolean).join("\n").trim()}\n`
}
