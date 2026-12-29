// Writes a note as plain Markdown for agents, screen readers and anyone who wants the words alone. Equations stay
// as LaTeX, and each figure becomes a description of what it shows.
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import remarkStringify from "remark-stringify"
import { unified } from "unified"
import remarkEquations from "../markdown/remark-equations.mjs"
import { splitWords } from "../markdown/words.ts"
import type { NoteData as WholeNote } from "../schemas.ts"

type NoteData = Omit<WholeNote, "authors">

import { attributesOf, type Figures, optionsOf, prepareNote } from "./components.ts"

// biome-ignore lint/suspicious/noExplicitAny: a syntax tree of many node types
type Node = any

const text = (value: string): Node => ({ type: "text", value })
const paragraph = (...children: Node[]): Node => ({ type: "paragraph", children })
/** Words that a component is given, in which $…$ is an equation. */
const words = (value: string): Node[] =>
  splitWords(value)
    .map((part: string, at: number) => (at % 2 ? { type: "inlineMath", value: part } : text(part)))
    .filter((node: Node) => node.value)
const strong = (value: string): Node => ({ type: "strong", children: words(value) })

const reader = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkEquations).use(remarkMdx)
const writer = unified()
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkEquations)
  .use(remarkStringify, { bullet: "-", rule: "-" })

const describe = (figures: Figures, figure: string, view: string) => {
  const { title, description } = figures[figure].views[view]
  return paragraph(strong(`Figure: ${title}.`), text(` ${description}`))
}

const range = (figures: Figures, figure: string, name: string) => {
  const { label, min, max, unit, options, press } = figures[figure].controls[name]
  if (press) return `The reader can press: ${label}.`
  const values = options ? options.map((option) => option.label).join(" or ") : `${min}${unit} to ${max}${unit}`
  return `The reader can change: ${label.toLowerCase()} (${values}).`
}

type Given = Record<string, string>
const plain: Record<string, (given: Given, children: Node[], figures: Figures) => Node[]> = {
  Step: ({ figure, view }, children, figures) => [describe(figures, figure, view), ...children],
  Figure: ({ name, view }, children, figures) => [describe(figures, name, view), ...children],
  Part: (_, children) => children,
  Control: ({ figure, name }, _, figures) => [paragraph(text(range(figures, figure, name)))],
  Value: ({ figure, name }, _, figures) => [text(`[live number: ${figures[figure].readouts[name].toLowerCase()}]`)],
  Guess: ({ question, options }, children) => [
    paragraph(strong(`Guess first: ${question}`)),
    {
      type: "list",
      spread: false,
      children: optionsOf(options).map((option) => ({ type: "listItem", children: [paragraph(...words(option))] })),
    },
    ...children,
  ],
  Say: ({ figure, name }, _, figures) => [
    paragraph(text(`[from the figure: ${figures[figure].readouts[name].toLowerCase()}]`)),
  ],
  Task: (_, children) => [paragraph(strong("To do with the figure:")), ...children],
  Check: ({ question, options, right, why }) => [
    paragraph(strong(`Check yourself: ${question}`)),
    {
      type: "list",
      spread: false,
      children: optionsOf(options).map((option) => ({ type: "listItem", children: [paragraph(...words(option))] })),
    },
    paragraph(
      strong("Answer:"),
      ...words(` ${optionsOf(options)[Number(right) - 1]}. ${optionsOf(why)[Number(right) - 1]}`),
    ),
  ],
  Answer: (_, children) => [paragraph(strong("Answer:")), ...children],
  LeftOpen: (_, children) => [paragraph(strong("Left open, on purpose:")), ...children],
  Definition: ({ title }, children) => [
    paragraph(strong(title ? `Definition: ${title}.` : "Definition:")),
    ...children,
  ],
  Callout: ({ title }, children) => [paragraph(strong(`${title}.`)), ...children],
  Video: ({ id, title }) => [paragraph(text(`Video: ${title || "on YouTube"}, https://www.youtube.com/watch?v=${id}`))],
  Cite: ({ number }, children) => [...children, text(` [${number}]`)],
}

const convert = (nodes: Node[], figures: Figures, fail: (message: string, node: Node) => void): Node[] =>
  nodes.flatMap((node) => {
    const children = node.children && convert(node.children, figures, fail)
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      const write = plain[node.name]
      return write ? write(attributesOf(node), children, figures) : children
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
export function noteText(data: NoteData, body: string, figures: Figures): string {
  const fail = (message: string, node: Node) => {
    const line = node.position ? ` (line ${node.position.start.line} after the frontmatter)` : ""
    throw new Error(`${data.title}: ${message}${line}`)
  }
  const tree = reader.parse(body)
  prepareNote(tree, data, figures, fail)
  const note = writer.stringify({ type: "root", children: convert(tree.children, figures, fail) })

  const list = (title: string, items: string[]) =>
    items.length ? `${title}\n\n${items.map((item) => `- ${item}`).join("\n")}\n` : ""
  const parts = [
    `# ${data.title}\n`,
    `${data.description}\n`,
    data.state === "draft" ? "This is a draft. Nobody has checked its physics yet.\n" : "",
    list("Before this note you should know:", data.needs),
    note,
    list("Where the path goes next:", data.leadsTo),
    data.sources.length ? "## Sources\n" : "",
    data.sources
      .map(({ by, title, url, supports }, i) => `${i + 1}. ${by}, [${title}](${url}). ${supports}`)
      .join("\n"),
  ]
  return `${parts.filter(Boolean).join("\n").trim()}\n`
}
