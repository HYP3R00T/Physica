/** What these functions need of a note and of a unit. Entries of Astro's collections fit as they are. */
type Entry = { id: string; data: { topics: string[]; hide: boolean; follows?: string } }
type Unit = { id: string; topics: string[] }

export type Placed<E, U> = E & { slug: string; unit: U }

/** Check where every note belongs, and give the ones to show in the order to read them. A note sits in the folder of its unit and
    names the topics it covers. Its file name is its permanent name and address. */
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
    if (data.topics.length === 0 && !data.hide) throw new Error(`Note "${id}" must name the topics it covers`)
    for (const topic of data.topics) {
      if (!unit.topics.includes(topic)) {
        throw new Error(`Note "${id}": the unit has no topic "${topic}". It has: ${unit.topics.join(", ")}`)
      }
      const other = covered.get(`${folder}#${topic}`)
      if (other) throw new Error(`The topic "${topic}" has two notes: ${other} and ${id}`)
      covered.set(`${folder}#${topic}`, id)
    }
    return { ...entry, slug, unit }
  })
  for (const { id, data } of notes) {
    if (data.follows && !names.has(data.follows)) {
      throw new Error(`Note "${id}" follows "${data.follows}", which doesn't exist`)
    }
  }
  const place = new Map(
    units.flatMap(({ id, topics }) => topics.map((topic) => `${id}#${topic}`)).map((key, at) => [key, at]),
  )
  const at = ({ unit, data }: Placed<E, U>) =>
    Math.min(...data.topics.map((topic) => place.get(`${unit.id}#${topic}`) ?? 0))
  return notes.filter(({ data }) => !data.hide).sort((a, b) => at(a) - at(b))
}
