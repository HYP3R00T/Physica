// How Physica's Markdown becomes HTML. The website and any other reader of the content use these same steps.
import type { RehypePlugins, RemarkPlugins } from "@astrojs/markdown-remark"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"
import rehypeCodeBlocks from "./rehype-code-blocks.mjs"
import rehypeEquationReferences, { rehypeEquationAnchors } from "./rehype-equation-references.mjs"
import rehypeRoadmapContent from "./rehype-roadmap-content.mjs"

export const remarkPlugins: RemarkPlugins = [remarkMath]

export const rehypePlugins: RehypePlugins = [
  rehypeEquationReferences,
  rehypeKatex,
  rehypeEquationAnchors,
  [rehypeCodeBlocks, { theme: { light: "github-light", dark: "github-dark-default" } }],
  // Scope roadmap heading links to each segment’s descriptive slug.
  rehypeRoadmapContent,
]
