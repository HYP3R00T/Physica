import type { Root } from "mdast"
import type { VFile } from "vfile"
import { prepareNote } from "../components/note/check.ts"
import type { Drawings, Figures } from "../components/note/list.ts"
import { linkTo, replaceReferences, sourceHtml } from "../components/note/sources.ts"

type Frontmatter = { figure?: string; sources?: { id: string; html: string }[] }

/** Checks a note as the website reads it, and hands its sources to the page. The first mistake stops the build and names its line. */
export default function remarkNote({ figures, drawings }: { figures: Figures; drawings: Drawings }) {
  return (tree: Root, file: VFile) => {
    if (!String(file.path).replaceAll("\\", "/").includes("/content/notes/")) return
    const facts = (file.data.astro as { frontmatter?: Frontmatter } | undefined)?.frontmatter ?? {}
    const sources = prepareNote(tree, facts, figures, drawings, (message, node) => file.fail(message, node as Root))
    replaceReferences(tree, linkTo)
    facts.sources = sources.map((source) => ({ id: source.id, html: sourceHtml(source) }))
  }
}
