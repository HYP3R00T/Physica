// The sources of a note are ordinary Markdown footnotes: [^book] in the text, and [^book]: … at the end. This numbers them in the
// order the reader meets them and takes them out of the text, so that the page can list them at its end.
import { toHtml } from "hast-util-to-html"
import type { Root } from "mdast"
import { toHast } from "mdast-util-to-hast"
import { renderMath } from "../../markdown/math-render.mjs"
import type { Fail } from "./check.ts"
import type { Node } from "./list.ts"

export type Source = { id: string; inside: Node[] }

/** What a source is called: its words up to the end of its first link. */
const nameOf = ({ inside }: Source) => {
  const words = (node: Node): string => node.value ?? (node.children ?? []).map(words).join("")
  const nodes: Node[] = inside.flatMap((node) => node.children ?? [])
  const link = nodes.findIndex(({ type }) => type === "link")
  return nodes
    .slice(0, link < 0 ? undefined : link + 1)
    .map(words)
    .join("")
}

/** Give every reference its number, and the sources in that order. One that the text never points to comes last. */
export function takeSources(tree: Root, fail: Fail): Source[] {
  const found = new Map<string, Source>()
  const used = new Map<string, Source>()
  const collect = (node: Node) => {
    if (!node.children) return
    node.children = node.children.filter((child: Node) => {
      if (child.type !== "footnoteDefinition") return true
      if (found.has(child.identifier)) fail(`Two sources are called [^${child.identifier}]`, child)
      found.set(child.identifier, { id: child.identifier, inside: child.children })
      return false
    })
    for (const child of node.children) collect(child)
  }
  const number = (node: Node) => {
    for (const child of node.children ?? []) {
      // Markdown leaves one that leads nowhere as it stands.
      const [, stray] = (child.type === "text" && child.value.match(/\[\^([^\]\s]+)\]/)) || []
      if (stray) fail(`There is no source "${stray}". Write it at the end of the note, as [^${stray}]: …`, child)
      const source = child.type === "footnoteReference" && found.get(child.identifier)
      if (source) {
        used.set(source.id, source)
        child.number = [...used.keys()].indexOf(source.id) + 1
        child.title = nameOf(source)
      }
      number(child)
    }
  }
  collect(tree as Node)
  number(tree as Node)
  return [...new Set([...used.values(), ...found.values()])]
}

/** Put something in the place of every reference, with a space in front. */
export function replaceReferences(node: Node, write: (reference: Node) => Node) {
  if (!node.children) return
  node.children = node.children.flatMap((child: Node, at: number) => {
    replaceReferences(child, write)
    if (child.type !== "footnoteReference") return [child]
    const before = node.children[at - 1]
    if (before?.type !== "text") return [{ type: "text", value: " " }, write(child)]
    before.value = `${before.value.trimEnd()} `
    return [write(child)]
  })
}

/** On the page, a number that leads to the list. */
export const linkTo = ({ identifier, number, title }: Node): Node => ({
  type: "link",
  url: `#source-${identifier}`,
  data: { hProperties: { className: ["cite"], ariaLabel: `Source ${number}: ${title}` } },
  children: [{ type: "text", value: `[${number}]` }],
})

export const sourceHtml = ({ inside }: Source): string => {
  const handlers = { inlineMath: (_: unknown, node: Node) => renderMath(node.value) }
  const html = toHtml(toHast({ type: "root", children: inside } as Root, { handlers }))
  // One paragraph stands in the list without a box of its own.
  return inside.length === 1 ? html.replace(/^<p>(.*)<\/p>$/s, "$1") : html
}
