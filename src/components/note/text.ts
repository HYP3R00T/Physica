// Writes a note as plain Markdown for agents, screen readers and anyone who wants the words alone. Equations stay
// as LaTeX, and each figure becomes a description of what it shows.
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkMdx from "remark-mdx"
import remarkParse from "remark-parse"
import remarkStringify from "remark-stringify"
import { unified } from "unified"
import remarkEquations from "../../markdown/remark-equations.mjs"
import { splitWords } from "../../markdown/words.ts"
import type { NoteData as WholeNote } from "../../schemas.ts"

type NoteData = Omit<WholeNote, "authors">

import { attributesOf, type Drawings, type Figures, type MARKS, optionsOf, prepareNote } from "./check.ts"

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
const marks: Record<(typeof MARKS)[number], string> = {
  question: "The question",
  try: "Try it",
  happens: "What happens",
  idea: "The idea",
  maths: "The mathematics",
  means: "What it means",
  limit: "Where it stops",
  check: "Check yourself",
}
const capital = (word: string) => word[0].toUpperCase() + word.slice(1)
const drawn = (drawings: Drawings, name?: string) =>
  name ? [paragraph(strong("Drawing:"), text(` ${drawings[name]}`))] : []

type Write = (given: Given, children: Node[], figures: Figures, drawings: Drawings) => Node[]
const plain: Record<string, Write> = {
  Label: ({ is }) => [paragraph({ type: "emphasis", children: [text(marks[is as keyof typeof marks])] })],
  Aside: ({ kind, name, drawing }, children, _, drawings) => [
    ...(kind ? [paragraph(strong(`${name} (${kind}).`))] : []),
    ...drawn(drawings, drawing),
    ...children,
  ],
  Drawing: ({ name }, children, _, drawings) => [...drawn(drawings, name), ...children],
  Key: ({ role, says }, children) => [
    paragraph(strong(`${capital(role)}.`), ...words(says ? ` ${says}` : "")),
    ...children,
  ],
  Next: (_, children) => children,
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

type Tell = (message: string, node: Node) => void
const convert = (nodes: Node[], figures: Figures, drawings: Drawings, fail: Tell): Node[] =>
  nodes.flatMap((node) => {
    const children = node.children && convert(node.children, figures, drawings, fail)
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
      const write = plain[node.name]
      return write ? write(attributesOf(node), children, figures, drawings) : children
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

  const list = (title: string, items: string[]) =>
    items.length ? `${title}\n\n${items.map((item) => `- ${item}`).join("\n")}\n` : ""
  const parts = [
    `# ${data.title}\n`,
    `${data.description}\n`,
    data.state === "draft" ? "This is a draft. Nobody has checked its physics yet.\n" : "",
    list("Before this note you should know:", data.needs),
    data.buildsOn ? `${data.buildsOn}\n` : "",
    note,
    list("Where the path goes next:", data.leadsTo),
    data.sources.length ? "## Sources\n" : "",
    data.sources
      .map(({ by, title, url, supports }, i) => `${i + 1}. ${by}, [${title}](${url}). ${supports}`)
      .join("\n"),
  ]
  return `${parts.filter(Boolean).join("\n").trim()}\n`
}
