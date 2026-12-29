// Checks one note the way the build does, in under a second and without building the site: its frontmatter, its
// components, its equations and its place on the roadmap.
import { globSync, readFileSync } from "node:fs"
import { basename, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { parseFrontmatter, unified } from "@astrojs/markdown-remark"
import { rehypePlugins, remarkNote, remarkPlugins } from "@physica/content/markdown"
import { noteText } from "@physica/content/note-text"
import { noteSchema } from "@physica/content/schemas"
import { about } from "@physica/figures/about"
import { described } from "@physica/figures/drawings"
import { z } from "zod"

const content = fileURLToPath(new URL("../../../../content/", import.meta.url))
const schema = noteSchema({ author: z.string() })

export const noteFiles = () => globSync("notes/**/*.mdx", { cwd: content }).map((path) => content + path)

/** Gives the note as plain text, or throws with the first thing that is wrong. */
export async function checkNote(path: string): Promise<string> {
  const unit = basename(dirname(path))
  if (!globSync(`roadmap/**/${unit}.mdx`, { cwd: content }).length) {
    throw new Error(`The roadmap has no unit "${unit}". The folder of a note is named after one`)
  }
  const { frontmatter, content: body } = parseFrontmatter(readFileSync(path, "utf8"), {
    // So that a mistake is reported on the line where the author sees it.
    frontmatter: "empty-with-lines",
  })
  const facts = schema.safeParse(frontmatter)
  if (!facts.success) throw new Error(`The top of the note:\n${z.prettifyError(facts.error)}`)

  const processor = unified({
    remarkPlugins: [...remarkPlugins, [remarkNote, { figures: about, drawings: described }]],
    rehypePlugins,
  })
  const options = { srcDir: new URL("../", import.meta.url), sourcemap: false, optimize: false }
  const renderer = await processor.createMdxRenderer?.({ syntaxHighlight: false }, options)
  await renderer?.process(body, path, frontmatter)
  return noteText(facts.data, body, about, described)
}
