// The components a note may use, and a check that it uses them correctly. The website and the plain text both start
// from here, so a note that builds is also one that an agent can read.
import type { Root } from "mdast"
import { renderMath } from "../markdown/math-render.mjs"
import { splitWords } from "../markdown/words.ts"
import type { About } from "./figures.ts"
import "mdast-util-mdx"

export type Figures = Record<string, About>
export type Source = { id: string; title: string; by: string; url: string; supports: string }
/** The parts of a note's frontmatter that its components depend on. */
export type NoteFacts = { figure?: string; sources?: Source[] }

export const KINDS = [
  "phenomenon",
  "quantity",
  "experiment",
  "concept",
  "model",
  "law",
  "principle",
  "theory",
  "formula",
] as const

/** What a part of a note does for the reader. The top of the note lists the ones it has. */
export const MARKS = ["question", "try", "happens", "maths", "move", "limit", "check"] as const
/** How a note goes about its topic. */
export const FORMS = ["quantity", "law", "derivation", "method"] as const

type Rule = { needs?: string[]; takes?: string[] }
const rules: Record<string, Rule> = {
  Step: { needs: ["view"], takes: ["mark", "kind"] },
  Figure: { needs: ["name", "view"] },
  Part: { needs: ["name"] },
  Control: { needs: ["name"] },
  Value: { needs: ["name"] },
  Guess: { needs: ["question", "options"] },
  Check: { needs: ["question", "options", "right", "why"] },
  Answer: {},
  Task: { needs: ["name"] },
  Say: { needs: ["name"] },
  LeftOpen: {},
  Cite: { needs: ["source"] },
  Definition: { takes: ["title"] },
  Callout: { needs: ["title"], takes: ["color"] },
  Video: { needs: ["id"], takes: ["title"] },
}

export type Fail = (message: string, node: { position?: unknown }) => void
type Attributes = Record<string, string>

export const attributesOf = (node: { attributes: { type: string; name?: unknown; value?: unknown }[] }) => {
  const found: Attributes = {}
  for (const { name, value } of node.attributes) {
    if (typeof name !== "string") continue
    found[name] = typeof value === "string" ? value : ((value as { value?: string } | null)?.value ?? "")
  }
  return found
}

/** The answers of a `<Guess>`, written as options={["…", "…"]}. */
export const optionsOf = (value: string): string[] => {
  const options: unknown = JSON.parse(value.replace(/,\s*\]$/, "]"))
  if (!Array.isArray(options) || options.length < 2 || options.some((option) => typeof option !== "string")) {
    throw new Error("not a list of words")
  }
  return options as string[]
}

/** Numbers inside an equation that come from the figure, written as \\live{name}. */
export const liveIn = (latex: string) => [...latex.matchAll(/\\live\{([\w-]+)\}/g)].map(([, name]) => name)

/** Check every component in a note, and write onto each what it needs to know from around it. */
export function prepareNote(tree: Root, facts: NoteFacts, figures: Figures, fail: Fail) {
  const sources = facts.sources ?? []
  const main = facts.figure
  if (main && !figures[main]) fail(`There is no figure "${main}"`, tree)

  type Around = { figure?: string; view?: string }
  // biome-ignore lint/suspicious/noExplicitAny: a syntax tree of many node types, narrowed by `type` below
  const walk = (node: any, around: Around) => {
    let inside = around
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") inside = check(node, around)
    if (node.type === "math" || node.type === "inlineMath") {
      for (const name of liveIn(node.value)) {
        if (!figures[around.figure ?? ""]?.readouts[name]) fail(`\\live{${name}} is no number of this figure`, node)
      }
    }
    for (const child of node.children ?? []) walk(child, inside)
  }

  // biome-ignore lint/suspicious/noExplicitAny: as above
  const check = (node: any, around: Around): Around => {
    const name: string = node.name ?? ""
    if (/^[a-z]/.test(name)) return around
    const rule = rules[name]
    if (!rule) {
      fail(`Notes have no <${name}>. They have: ${Object.keys(rules).join(", ")}`, node)
      return around
    }
    const given = attributesOf(node)
    const allowed = [...(rule.needs ?? []), ...(rule.takes ?? [])]
    for (const key of rule.needs ?? []) if (!given[key]) fail(`<${name}> needs ${key}="…"`, node)
    for (const key of Object.keys(given)) {
      if (!allowed.includes(key)) fail(`<${name}> has no "${key}". It takes: ${allowed.join(", ") || "nothing"}`, node)
    }
    const add = (extra: Attributes) => {
      for (const [key, value] of Object.entries(extra))
        node.attributes.push({ type: "mdxJsxAttribute", name: key, value })
    }

    if (name === "Step" || name === "Figure") {
      const figure = name === "Figure" ? given.name : main
      if (!figure) fail('<Step> needs a main figure: write "figure: …" at the top of the note', node)
      else if (!figures[figure]) fail(`There is no figure "${figure}"`, node)
      else if (!figures[figure].views[given.view]) {
        fail(
          `The figure "${figure}" has no view "${given.view}". It has: ${Object.keys(figures[figure].views).join(", ")}`,
          node,
        )
      }
      if (given.kind && !(KINDS as readonly string[]).includes(given.kind)) {
        fail(`Unknown kind "${given.kind}". Use one of: ${KINDS.join(", ")}`, node)
      }
      if (given.mark && !(MARKS as readonly string[]).includes(given.mark)) {
        fail(`Unknown mark "${given.mark}". Use one of: ${MARKS.join(", ")}`, node)
      }
      if (name === "Step" && figure) add({ figure })
      return { figure, view: given.view }
    }

    if (["Part", "Control", "Value", "Say", "Task"].includes(name)) {
      type List = "parts" | "controls" | "readouts" | "tasks"
      const lists: Record<string, List> = { Part: "parts", Control: "controls", Task: "tasks" }
      const list = lists[name] ?? "readouts"
      const known = figures[around.figure ?? ""]?.[list]
      if (!known) fail(`<${name}> must sit inside a <Step> or a <Figure>`, node)
      else if (!known[given.name]) {
        fail(
          `The figure "${around.figure}" has no ${list.slice(0, -1)} "${given.name}". It has: ${Object.keys(known).join(", ")}`,
          node,
        )
      } else if (name !== "Part") add({ figure: around.figure ?? "", view: around.view ?? "" })
    }
    if (name === "Check") {
      try {
        const [options, why] = [optionsOf(given.options), optionsOf(given.why)]
        if (options.length !== why.length) throw new Error()
        if (!options[Number(given.right) - 1]) throw new Error()
      } catch {
        fail(
          'A <Check> needs options={["…", "…"]}, one reason for each in why={["…", "…"]}, and right="1" for the first',
          node,
        )
      }
    }
    if (name === "Guess") {
      try {
        optionsOf(given.options)
      } catch {
        fail(
          'Write the answers of a <Guess> as options={["one", "two"]}, in double quotes, with \\\\ for each \\ of an equation',
          node,
        )
      }
    }
    // The page draws these later, where a mistake could no longer name its line.
    const words = [
      given.title,
      given.question,
      ...(given.options ? optionsOf(given.options) : []),
      ...(given.why ? optionsOf(given.why) : []),
    ]
    for (const value of words.filter(Boolean)) {
      try {
        // In a list of answers, \\t and \\f are a tab and a new page rather than the start of \\theta and \\frac.
        if (/[\b\f\n\r\t\v]/.test(value)) throw new Error("Write \\\\ for each \\ of an equation in an answer")
        for (const [at, part] of splitWords(value).entries()) if (at % 2) renderMath(part)
      } catch (error) {
        fail((error as Error).message, node)
      }
    }
    if (name === "Cite") {
      const at = sources.findIndex(({ id }) => id === given.source)
      if (at < 0) fail(`There is no source "${given.source}" at the top of the note`, node)
      else add({ number: String(at + 1), url: sources[at].url, title: `${sources[at].by}, ${sources[at].title}` })
    }
    return around
  }
  walk(tree, {})
}
