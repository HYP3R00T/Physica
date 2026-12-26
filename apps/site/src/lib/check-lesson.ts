// Checks one lesson the way the build does, in under a second and without building the site: its frontmatter, its
// components, its equations and its place on the roadmap.
import { globSync, readFileSync } from "node:fs"
import { basename, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { parseFrontmatter, unified } from "@astrojs/markdown-remark"
import { lessonText } from "@physica/content/lesson-text"
import { rehypePlugins, remarkLesson, remarkPlugins } from "@physica/content/markdown"
import { lessonSchema } from "@physica/content/schemas"
import { about } from "@physica/figures/about"
import { z } from "zod"

const content = fileURLToPath(new URL("../../../../content/", import.meta.url))
const schema = lessonSchema({ author: z.string() })

export const lessonFiles = () => globSync("lessons/**/*.mdx", { cwd: content }).map((path) => content + path)

/** Gives the lesson as plain text, or throws with the first thing that is wrong. */
export async function checkLesson(path: string): Promise<string> {
  const unit = basename(dirname(path))
  if (!globSync(`roadmap/**/${unit}.mdx`, { cwd: content }).length) {
    throw new Error(`The roadmap has no unit "${unit}". The folder of a lesson is named after one`)
  }
  const { frontmatter, content: body } = parseFrontmatter(readFileSync(path, "utf8"))
  const facts = schema.safeParse(frontmatter)
  if (!facts.success) throw new Error(`The top of the lesson:\n${z.prettifyError(facts.error)}`)
  const text = lessonText(facts.data, body, about)

  const processor = unified({ remarkPlugins: [...remarkPlugins, [remarkLesson, { figures: about }]], rehypePlugins })
  const options = { srcDir: new URL("../", import.meta.url), sourcemap: false, optimize: false }
  const renderer = await processor.createMdxRenderer?.({ syntaxHighlight: false }, options)
  await renderer?.process(body, path, frontmatter)
  return text
}
