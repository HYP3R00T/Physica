// pnpm note <name>: check one note and print it as an agent or a screen reader gets it.
import { basename, relative } from "node:path"
import { checkNote, noteFiles } from "../src/components/note/check-note.ts"

const name = process.argv[2]?.replace(/\.mdx$/, "")
const files = noteFiles()
const path = files.find((file) => basename(file, ".mdx") === name)
if (!path) {
  const names = files.map((file) => basename(file, ".mdx")).sort()
  console.error(`${name ? `There is no note "${name}".` : "Name a note."} Notes: ${names.join(", ")}`)
  process.exit(1)
}
try {
  console.log(await checkNote(path))
  console.error("This note is fine.")
} catch (error) {
  const line = (error as { line?: number }).line
  if (line) console.error(`${relative(process.env.INIT_CWD ?? process.cwd(), path)}:${line}`)
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
