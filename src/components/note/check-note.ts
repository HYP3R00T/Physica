// Checks one note the way the build does, in under a second and without building the site: its frontmatter, its components, its
// equations, its sources, its links to other notes and its place on the roadmap.
import { globSync, readFileSync } from "node:fs"
import { basename, dirname, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { parseFrontmatter, unified } from "@astrojs/markdown-remark"
import { z } from "zod"
import { about } from "../../figures/about.ts"
import { described } from "../../figures/drawings/index.ts"
import { placeNotes } from "../../lib/place-notes.ts"
import { rehypePlugins, remarkNote, remarkPlugins } from "../../markdown/index.ts"
import { readTopics } from "../../roadmap/topics.ts"
import { noteSchema } from "../../schemas.ts"
import { noteText } from "./text.ts"

const content = fileURLToPath(new URL("../../../content/", import.meta.url))
const schema = noteSchema({ author: z.string() })

export const noteFiles = () => globSync("notes/**/*.mdx", { cwd: content }).map((path) => content + path)

const read = (path: string) =>
  // So that a mistake is reported on the line where the author sees it.
  parseFrontmatter(readFileSync(path, "utf8"), { frontmatter: "empty-with-lines" })

/** A link to a note that isn't there, or that readers can't see yet. */
function checkLinks(body: string) {
  for (const [index, line] of body.split("\n").entries()) {
    for (const [, name] of line.matchAll(/\]\(\/notes\/([^)#]+)/g)) {
      const target = noteFiles().find((path) => basename(path, ".mdx") === name)
      const problem = !target ? "there is no such note" : read(target).frontmatter.hide ? "that note is hidden" : ""
      if (problem) throw Object.assign(new Error(`This links to /notes/${name}, but ${problem}`), { line: index + 1 })
    }
  }
}

/** Gives the note as plain text, or throws with the first thing that is wrong. */
export async function checkNote(path: string): Promise<string> {
  const { frontmatter, content: body } = read(path)
  const facts = schema.safeParse(frontmatter)
  if (!facts.success) throw new Error(`The top of the note:\n${z.prettifyError(facts.error)}`)

  const unit = basename(dirname(path))
  const roadmap = globSync(`roadmap/**/${unit}.mdx`, { cwd: content })
  const units = roadmap.map((file) => ({ id: unit, topics: readTopics(readFileSync(content + file, "utf8")) }))
  placeNotes([{ id: relative(`${content}notes`, path).replace(/\.mdx$/, ""), data: facts.data }], units)
  checkLinks(body)

  const processor = unified({
    remarkPlugins: [...remarkPlugins, [remarkNote, { figures: about, drawings: described }]],
    rehypePlugins,
  })
  const options = { srcDir: new URL("../../", import.meta.url), sourcemap: false, optimize: false }
  const renderer = await processor.createMdxRenderer?.({ syntaxHighlight: false }, options)
  await renderer?.process(body, path, frontmatter)
  return noteText(facts.data, body, about, described)
}
