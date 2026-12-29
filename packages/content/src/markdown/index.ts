// How Physica's Markdown becomes HTML. The website and any other reader of the content use these same steps.
import type { RehypePlugins, RemarkPlugins } from "@astrojs/markdown-remark"
import remarkMath from "remark-math"
import remarkNote from "../note/remark-note.ts"
import rehypeCodeBlocks from "./rehype-code-blocks.mjs"
import rehypeEquationReferences from "./rehype-equation-references.mjs"
import rehypeHeadingWords from "./rehype-heading-words.mjs"
import rehypeMath from "./rehype-math.mjs"
import rehypeRoadmapTopics from "./rehype-roadmap-topics.mjs"
import remarkEquations from "./remark-equations.mjs"

export { remarkNote }
export const remarkPlugins: RemarkPlugins = [remarkMath, remarkEquations]

export const rehypePlugins: RehypePlugins = [
  rehypeHeadingWords,
  rehypeEquationReferences,
  rehypeMath,
  [rehypeCodeBlocks, { theme: "github-light" }],
  rehypeRoadmapTopics,
]
