/** What these functions need of a note and of a unit. Entries of Astro's collections fit as they are. */
type Entry = { id: string; data: { topics?: string[]; hide: boolean } }
type Unit = { id: string; topics: { slug: string }[] }

export type Placed<E, U> = E & { slug: string; unit: U; topics: string[] }

/** Check where every note belongs, and give the ones to show in the order to read them. A note sits in the folder of its unit and
    has the name of its topic there, unless it says which topics it covers. Its file name is its permanent address. */
export function placeNotes<E extends Entry, U extends Unit>(entries: E[], units: U[]): Placed<E, U>[] {
  const byId = new Map(units.map((unit) => [unit.id, unit]))
  const names = new Map<string, string>()
  const covered = new Map<string, string>()
  const notes = entries.map((entry) => {
    const { id, data } = entry
    const [folder, slug, ...rest] = id.split("/")
    if (!slug || rest.length > 0) throw new Error(`Note "${id}" must sit in one folder: <roadmap unit>/<note>.mdx`)
    const unit = byId.get(folder)
    if (!unit) throw new Error(`Note "${id}": the roadmap has no unit "${folder}"`)
    const same = names.get(slug)
    if (same) throw new Error(`Two notes share the name "${slug}": ${same} and ${id}`)
    names.set(slug, id)
    const all = unit.topics.map((topic) => topic.slug)
    const topics = data.topics ?? all.filter((topic) => topic === slug)
    if (topics.length === 0 && !data.hide) {
      throw new Error(
        `Note "${id}": the unit has no topic "${slug}". Name the file after a topic, or write "topics: [...]" at the top. The unit has: ${all.join(", ")}`,
      )
    }
    for (const topic of topics) {
      if (!all.includes(topic)) {
        throw new Error(`Note "${id}": the unit has no topic "${topic}". It has: ${all.join(", ")}`)
      }
      const other = covered.get(`${folder}#${topic}`)
      if (other) throw new Error(`The topic "${topic}" has two notes: ${other} and ${id}`)
      covered.set(`${folder}#${topic}`, id)
    }
    return { ...entry, slug, unit, topics }
  })
  const place = new Map(
    units.flatMap(({ id, topics }) => topics.map(({ slug }) => `${id}#${slug}`)).map((key, at) => [key, at]),
  )
  const at = ({ unit, topics }: Placed<E, U>) =>
    Math.min(...topics.map((topic) => place.get(`${unit.id}#${topic}`) ?? 0))
  return notes.filter(({ data }) => !data.hide).sort((a, b) => at(a) - at(b))
}
