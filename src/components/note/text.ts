// Writes a note as plain Markdown for agents, screen readers and anyone who wants the words alone. Equations stay
// as LaTeX, and each figure becomes a description of what it shows.
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import remarkStringify from "remark-stringify"
import { unified } from "unified"
import remarkEquations from "../../markdown/remark-equations.mjs"
import type { NoteData as WholeNote } from "../../schemas.ts"
import { attributesOf, prepareNote } from "./check.ts"
import { type Drawings, type Figures, list, type Node } from "./list.ts"

type NoteData = Omit<WholeNote, "authors">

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
      return [{ ...node, value: node.value.replace(/\\live\{([\w-]+)\}/g, "\\text{[$1]}") }]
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
  prepareNote(tree, data, figures, drawings, fail)
  const note = writer.stringify({ type: "root", children: convert(tree.children, figures, drawings, fail) })

  const listed = (title: string, items: string[]) =>
    items.length ? `${title}\n\n${items.map((item) => `- ${item}`).join("\n")}\n` : ""
  const parts = [
    `# ${data.title}\n`,
    `${data.description}\n`,
    data.state === "draft" ? "This is a draft. Nobody has checked its physics yet.\n" : "",
    listed("Before this note you should know:", data.needs),
    data.buildsOn ? `${data.buildsOn}\n` : "",
    note,
    listed("Where the path goes next:", data.leadsTo),
    data.sources.length ? "## Sources\n" : "",
    data.sources
      .map(({ by, title, url, supports }, i) => `${i + 1}. ${by}, [${title}](${url}). ${supports}`)
      .join("\n"),
  ]
  return `${parts.filter(Boolean).join("\n").trim()}\n`
}
