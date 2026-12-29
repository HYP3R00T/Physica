// How Physica's Markdown becomes HTML. The website and any other reader of the content use these same steps.
import type { RehypePlugins, RemarkPlugins } from "@astrojs/markdown-remark"
import remarkMath from "remark-math"
import remarkLesson from "../lesson/remark-lesson.ts"
import rehypeCodeBlocks from "./rehype-code-blocks.mjs"
import rehypeEquationReferences from "./rehype-equation-references.mjs"
import rehypeMath from "./rehype-math.mjs"
import rehypeRoadmapTopics from "./rehype-roadmap-topics.mjs"

export { remarkLesson }
export const remarkPlugins: RemarkPlugins = [remarkMath]

export const rehypePlugins: RehypePlugins = [
  rehypeEquationReferences,
  rehypeMath,
  [rehypeCodeBlocks, { theme: "github-light" }],
  rehypeRoadmapTopics,
]
