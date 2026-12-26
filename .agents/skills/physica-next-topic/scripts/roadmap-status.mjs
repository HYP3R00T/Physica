// Lists the notes that exist and the roadmap segments nearest to being teachable.
// Usage, from the repository root: node <this file> [segment-name]
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { basename, dirname, join, relative } from "node:path"

const notesFolder = "content/notes"
const roadmapFolder = "content/roadmap"

if (!existsSync(notesFolder) || !existsSync(roadmapFolder)) {
  console.error("Run this from the root of the Physica repository.")
  process.exit(1)
}

const unquote = (text) => text.trim().replace(/^(["'])(.*)\1$/, "$2")

// Reads only what this script needs: single values and plain lists.
function readFrontmatter(path) {
  const text = readFileSync(path, "utf8")
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const data = {}
  let list
  for (const line of block?.[1].split(/\r?\n/) ?? []) {
    const item = line.match(/^\s*-\s+(.+)$/)
    const field = line.match(/^([A-Za-z]\w*):\s*(.*)$/)
    if (item && list) data[list].push(unquote(item[1]))
    else if (field) {
      const [, name, value] = field
      list = undefined
      if (value.startsWith("[")) data[name] = value.slice(1, -1).split(",").map(unquote).filter(Boolean)
      else if (value) data[name] = unquote(value)
      else {
        data[name] = []
        list = name
      }
    }
  }
  return { data, body: text.slice(block?.[0].length ?? 0).trim() }
}

const filesIn = (folder) =>
  readdirSync(folder, { recursive: true })
    .filter((path) => /\.mdx?$/.test(path))
    .map((path) => join(folder, path))
    .sort()

const slugOf = (path) => basename(path).replace(/\.mdx?$/, "")
const asList = (value) => (Array.isArray(value) ? value : value ? [value] : [])

const notes = filesIn(notesFolder).map((path) => ({ path, folder: dirname(path), ...readFrontmatter(path) }))
const modules = notes.filter(({ path }) => slugOf(path) === "index")
const lessons = notes.filter(({ path }) => slugOf(path) !== "index")
const moduleFor = new Map(modules.map((module) => [module.data.roadmap, module]))

function stateOf(note) {
  const words = note.body.split(/\s+/).filter(Boolean).length
  const module = modules.find(({ folder }) => folder === note.folder)
  const hidden = note.data.hide === "true" || module?.data.hide === "true"
  const state = words < 50 ? "empty" : note.data.draft === "true" ? "draft" : "published"
  return { state, hidden, words }
}

const segments = new Map(
  filesIn(roadmapFolder)
    .filter((path) => slugOf(path) !== "index")
    .map((path) => {
      const { data, body } = readFrontmatter(path)
      const domain = relative(roadmapFolder, path).split(/[\\/]/)[0]
      return [slugOf(path), { path, domain, data, body, needs: asList(data.dependencies) }]
    }),
)

const opens = new Map([...segments.keys()].map((name) => [name, []]))
for (const [name, { needs }] of segments) for (const need of needs) opens.get(need)?.push(name)

function reach(name, next, seen = new Set()) {
  for (const other of next(name) ?? []) {
    if (seen.has(other)) continue
    seen.add(other)
    reach(other, next, seen)
  }
  return seen
}
const allNeeds = (name) => reach(name, (id) => segments.get(id)?.needs)
const allOpens = (name) => reach(name, (id) => opens.get(id))

const lessonsFor = (name) => lessons.filter(({ folder }) => folder === moduleFor.get(name)?.folder)
const isStarted = (name) => lessonsFor(name).some((note) => stateOf(note).state === "published")
const describeLesson = (note) => {
  const { state, hidden, words } = stateOf(note)
  return `${note.data.title} (${state}${hidden ? ", hidden" : ""}, ${words} words) ${note.path}`
}

const chosen = process.argv[2]
if (chosen) {
  const segment = segments.get(chosen)
  if (!segment) {
    const close = [...segments.keys()].filter((name) => name.includes(chosen))
    console.error(`No segment called "${chosen}".${close.length ? ` Did you mean: ${close.join(", ")}?` : ""}`)
    process.exit(1)
  }
  const list = (names) => ([...names].length ? [...names].join(", ") : "nothing")
  console.log(`${segment.data.title}\n${segment.path}\n`)
  console.log(`Recorded needs: ${list(segment.needs)}`)
  console.log(`Everything before it: ${list(allNeeds(chosen))}`)
  console.log(`Opens directly: ${list(opens.get(chosen))}`)
  console.log("Lessons:")
  for (const note of lessonsFor(chosen)) console.log(`- ${describeLesson(note)}`)
  if (!lessonsFor(chosen).length) console.log("- none")
  console.log(`\n${segment.body}`)
} else {
  console.log("Lessons\n")
  for (const note of lessons) console.log(`- ${describeLesson(note)}`)

  const waiting = [...segments]
    .filter(([name]) => !isStarted(name))
    .map(([name, { domain }]) => ({
      name,
      domain,
      missing: [...allNeeds(name)].filter((need) => !isStarted(need)).length,
      opens: allOpens(name).size,
    }))
    .sort((a, b) => a.missing - b.missing || b.opens - a.opens || a.name.localeCompare(b.name))

  console.log(`\nSegments: ${segments.size}. Without a published lesson: ${waiting.length}.`)
  for (const domain of new Set(waiting.map((entry) => entry.domain))) {
    console.log(`\nNearest in ${domain} (segments missing before it, segments it leads to)\n`)
    for (const entry of waiting.filter((other) => other.domain === domain).slice(0, 12))
      console.log(`- ${entry.name} (${entry.missing}, ${entry.opens})`)
  }
  console.log("\nCounts follow the recorded dependencies, which often hold reading order instead of real needs.")
}
