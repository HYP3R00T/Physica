import type { Root } from "mdast"
import type { VFile } from "vfile"
import { type Figures, type NoteFacts, prepareNote } from "./components.ts"

/** Checks a note as the website reads it. The first mistake stops the build and names its line. */
export default function remarkNote({ figures }: { figures: Figures }) {
  return (tree: Root, file: VFile) => {
    if (!String(file.path).replaceAll("\\", "/").includes("/content/notes/")) return
    const facts = (file.data.astro as { frontmatter?: NoteFacts } | undefined)?.frontmatter ?? {}
    prepareNote(tree, facts, figures, (message, node) => file.fail(message, node as Root))
  }
}
