// Every component a note may use: what it must be given, what it may be given, and how it reads as plain text. To add one, write
// its file in this folder and give it an entry here. The website, the checks and the plain text all start from this list.
import type { About } from "../../figures/kit/types.ts"
import { splitWords } from "../../markdown/words.ts"
import { marks } from "./marks.ts"

export type Figures = Record<string, About>
/** What each still drawing shows, in words. */
export type Drawings = Record<string, string>
export type Given = Record<string, string>

export const KINDS = ["phenomenon", "quantity", "experiment", "concept", "model", "law", "principle", "theory"] as const
/** What an equation is, which is not the same as what it says. */
export const ROLES = ["definition", "law", "principle", "result", "approximation"] as const

// biome-ignore lint/suspicious/noExplicitAny: a syntax tree of many node types
export type Node = any
type Component = {
  needs?: string[]
  takes?: string[]
  text: (given: Given, inside: Node[], figures: Figures, drawings: Drawings) => Node[]
}

/** The answers of a `<Guess>`, written as options={["…", "…"]}. */
export const optionsOf = (value: string): string[] => {
  const options: unknown = JSON.parse(value.replace(/,\s*\]$/, "]"))
  if (!Array.isArray(options) || options.length < 2 || options.some((option) => typeof option !== "string")) {
    throw new Error("not a list of words")
  }
  return options as string[]
}

const text = (value: string): Node => ({ type: "text", value })
export const paragraph = (...children: Node[]): Node => ({ type: "paragraph", children })
/** Words that a component is given, in which $…$ is an equation. */
const words = (value: string): Node[] =>
  splitWords(value)
    .map((part: string, at: number) => (at % 2 ? { type: "inlineMath", value: part } : text(part)))
    .filter((node: Node) => node.value)
const strong = (value: string): Node => ({ type: "strong", children: words(value) })
const capital = (word: string) => word[0].toUpperCase() + word.slice(1)
const choices = (options: string): Node => ({
  type: "list",
  spread: false,
  children: optionsOf(options).map((option) => ({ type: "listItem", children: [paragraph(...words(option))] })),
})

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
const drawn = (drawings: Drawings, name?: string) =>
  name ? [paragraph(strong("Drawing:"), text(` ${drawings[name]}`))] : []

export const list: Record<string, Component> = {
  BuildsOn: { text: (_, inside) => inside },
  Next: { text: (_, inside) => inside },
  Label: {
    needs: ["is"],
    text: ({ is }) => [paragraph({ type: "emphasis", children: [text(marks[is as keyof typeof marks].name)] })],
  },
  Aside: {
    takes: ["kind", "name", "drawing"],
    text: ({ kind, name, drawing }, inside, _, drawings) => [
      ...(kind ? [paragraph(strong(`${name} (${kind}).`))] : []),
      ...drawn(drawings, drawing),
      ...inside,
    ],
  },
  Drawing: { needs: ["name"], text: ({ name }, inside, _, drawings) => [...drawn(drawings, name), ...inside] },
  Key: {
    needs: ["role"],
    takes: ["says"],
    text: ({ role, says }, inside) => [
      paragraph(strong(`${capital(role)}.`), ...words(says ? ` ${says}` : "")),
      ...inside,
    ],
  },
  Definition: {
    takes: ["title"],
    text: ({ title }, inside) => [paragraph(strong(title ? `Definition: ${title}.` : "Definition:")), ...inside],
  },
  Callout: {
    needs: ["title"],
    takes: ["color"],
    text: ({ title }, inside) => [paragraph(strong(`${title}.`)), ...inside],
  },
  Video: {
    needs: ["id"],
    takes: ["title"],
    text: ({ id, title }) => [
      paragraph(text(`Video: ${title || "on YouTube"}, https://www.youtube.com/watch?v=${id}`)),
    ],
  },
  LeftOpen: { text: (_, inside) => [paragraph(strong("Left open, on purpose:")), ...inside] },

  // Questions for the reader.
  Answer: { text: (_, inside) => [paragraph(strong("Answer:")), ...inside] },
  Guess: {
    needs: ["question", "options"],
    text: ({ question, options }, inside) => [
      paragraph(strong(`Guess first: ${question}`)),
      choices(options),
      ...inside,
    ],
  },
  Check: {
    needs: ["question", "options", "right", "why"],
    text: ({ question, options, right, why }) => [
      paragraph(strong(`Check yourself: ${question}`)),
      choices(options),
      paragraph(
        strong("Answer:"),
        ...words(` ${optionsOf(options)[Number(right) - 1]}. ${optionsOf(why)[Number(right) - 1]}`),
      ),
    ],
  },

  // A live figure, and what belongs inside it.
  Figure: {
    needs: ["name", "view"],
    text: ({ name, view }, inside, figures) => [describe(figures, name, view), ...inside],
  },
  Step: {
    needs: ["view"],
    takes: ["mark", "kind"],
    text: ({ figure, view }, inside, figures) => [describe(figures, figure, view), ...inside],
  },
  Control: {
    needs: ["name"],
    text: ({ figure, name }, _, figures) => [paragraph(text(range(figures, figure, name)))],
  },
  Value: {
    needs: ["name"],
    text: ({ figure, name }, _, figures) => [text(`[live number: ${figures[figure].readouts[name].toLowerCase()}]`)],
  },
  Say: {
    needs: ["name"],
    text: ({ figure, name }, _, figures) => [
      paragraph(text(`[from the figure: ${figures[figure].readouts[name].toLowerCase()}]`)),
    ],
  },
  Term: { needs: ["color"], text: (_, inside) => inside },
  Part: { needs: ["name"], text: (_, inside) => inside },
  Task: { needs: ["name"], text: (_, inside) => [paragraph(strong("To do with the figure:")), ...inside] },
}
