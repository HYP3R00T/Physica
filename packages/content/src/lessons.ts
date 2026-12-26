/** What these functions need of a module or note. Entries of Astro's collections fit as they are. */
export type LearningEntry = {
  id: string
  filePath?: string
  data: {
    title: string
    related: string[]
    authors: unknown[]
    roadmap?: string
    draft: boolean
    hide?: boolean
  }
}

const RESERVED_SLUGS = new Set([
  "404",
  "api",
  "assets",
  "_astro",
  "post",
  "components",
  "roadmap",
  "modules",
  "lessons",
  "studio",
])
const withoutExtension = (id: string) => id.replace(/\.(?:md|mdx)$/, "")
const pathParts = (entry: LearningEntry) => withoutExtension(entry.id).split("/")

export const isModule = (entry: LearningEntry) => /(?:^|\/)index\.(?:md|mdx)$/.test(entry.filePath ?? "")

export const getModuleFolder = (entry: LearningEntry) => pathParts(entry)[0]

export const getModuleSlug = (entry: LearningEntry) => getModuleFolder(entry)

export const getNoteSlug = (entry: LearningEntry) => {
  const filename = pathParts(entry).at(-1) ?? entry.id
  return filename.replace(/^\d+-/, "")
}

export const getNoteOrder = (entry: LearningEntry) => {
  const filename = pathParts(entry).at(-1) ?? ""
  const prefix = filename.match(/^(\d+)-/)?.[1]
  return prefix ? Number(prefix) : Number.POSITIVE_INFINITY
}

export const sortNotes = <T extends LearningEntry>(notes: T[]) =>
  [...notes].sort((left, right) => {
    const order = getNoteOrder(left) - getNoteOrder(right)
    return order || left.data.title.localeCompare(right.data.title)
  })

export const getModuleNotes = <T extends LearningEntry>(entries: T[], module: LearningEntry) => {
  const folder = getModuleFolder(module)
  return sortNotes(entries.filter((entry) => !isModule(entry) && getModuleFolder(entry) === folder))
}

// Hiding a module also hides its notes. Draft is a status, not a visibility filter.
export const getVisibleLearning = <T extends LearningEntry>(entries: T[]) => {
  const visibleFolders = new Set(entries.filter((entry) => isModule(entry) && !entry.data.hide).map(getModuleFolder))
  return entries.filter((entry) => !entry.data.hide && (isModule(entry) || visibleFolders.has(getModuleFolder(entry))))
}

export const validateContent = (entries: LearningEntry[]) => {
  const modules = entries.filter(isModule)
  const moduleFolders = new Set(modules.map(getModuleFolder))
  const publicSlugs = new Map<string, string>()

  for (const entry of entries) {
    if (!isModule(entry) && !entry.data.draft && entry.data.authors.length === 0) {
      throw new Error(`Published note "${entry.id}" needs at least one author.`)
    }

    if (!isModule(entry) && !moduleFolders.has(getModuleFolder(entry))) {
      throw new Error(`Note "${entry.id}" has no module index file.`)
    }

    if (!isModule(entry) && pathParts(entry).length !== 2) {
      throw new Error(`Note "${entry.id}" is nested too deeply. Notes must live directly inside a module folder.`)
    }

    const slug = isModule(entry) ? getModuleSlug(entry) : getNoteSlug(entry)
    if (RESERVED_SLUGS.has(slug)) {
      throw new Error(`The public slug "${slug}" is reserved and cannot be used by "${entry.id}".`)
    }
    const existing = publicSlugs.get(slug)
    if (existing) {
      throw new Error(`Duplicate public slug "${slug}" in "${existing}" and "${entry.id}".`)
    }
    publicSlugs.set(slug, entry.id)
  }

  const moduleSlugs = new Set(modules.map(getModuleSlug))
  for (const module of modules) {
    for (const related of module.data.related) {
      if (!moduleSlugs.has(related)) {
        throw new Error(`Module "${module.id}" references unknown module "${related}".`)
      }
    }
  }
}

export function mapRoadmapModules<T extends LearningEntry>(
  entries: T[],
  segments: { id: string; data: { draft: boolean; hide?: boolean } }[],
) {
  const bySegment = new Map<string, T>()
  const targets = new Map(segments.map((segment) => [segment.id, segment]))
  for (const entry of entries) {
    if (entry.data.hide) continue
    const target = entry.data.roadmap
    if (!target) continue
    if (targets.get(target)?.data.hide) continue
    if (!isModule(entry)) throw new Error(`Set roadmap on the module index, not the note "${entry.id}".`)
    const segment = targets.get(target)
    if (!segment) throw new Error(`Module "${entry.id}" references unknown roadmap segment "${target}".`)
    const existing = bySegment.get(target)
    if (existing) throw new Error(`Roadmap segment "${target}" is linked to both "${existing.id}" and "${entry.id}".`)
    bySegment.set(target, entry)
  }
  return new Map([...bySegment].filter(([target, module]) => !module.data.hide && !targets.get(target)?.data.hide))
}
