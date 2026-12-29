import type { Root } from "mdast"
import type { VFile } from "vfile"
import { type NoteFacts, prepareNote } from "../components/note/check.ts"
import type { Drawings, Figures } from "../components/note/list.ts"

/** Checks a note as the website reads it. The first mistake stops the build and names its line. */
export default function remarkNote({ figures, drawings }: { figures: Figures; drawings: Drawings }) {
  return (tree: Root, file: VFile) => {
    if (!String(file.path).replaceAll("\\", "/").includes("/content/notes/")) return
    const facts = (file.data.astro as { frontmatter?: NoteFacts } | undefined)?.frontmatter ?? {}
    prepareNote(tree, facts, figures, drawings, (message, node) => file.fail(message, node as Root))
  }
}
