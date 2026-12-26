// pnpm lesson <name>: check one lesson and print it as an agent or a screen reader gets it.
import { basename } from "node:path"
import { checkLesson, lessonFiles } from "../src/lib/check-lesson.ts"

const name = process.argv[2]?.replace(/\.mdx$/, "")
const files = lessonFiles()
const path = files.find((file) => basename(file, ".mdx") === name)
if (!path) {
  const names = files.map((file) => basename(file, ".mdx")).sort()
  console.error(`${name ? `There is no lesson "${name}".` : "Name a lesson."} Lessons: ${names.join(", ")}`)
  process.exit(1)
}
try {
  console.log(await checkLesson(path))
  console.error("This lesson is fine.")
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
