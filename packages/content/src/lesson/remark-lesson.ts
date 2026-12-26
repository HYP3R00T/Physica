import type { Root } from "mdast"
import type { VFile } from "vfile"
import { type Figures, type LessonFacts, prepareLesson } from "./components.ts"

/** Checks a lesson as the website reads it. The first mistake stops the build and names its line. */
export default function remarkLesson({ figures }: { figures: Figures }) {
  return (tree: Root, file: VFile) => {
    if (!String(file.path).replaceAll("\\", "/").includes("/content/lessons/")) return
    const facts = (file.data.astro as { frontmatter?: LessonFacts } | undefined)?.frontmatter ?? {}
    prepareLesson(tree, facts, figures, (message, node) => file.fail(message, node as Root))
  }
}
