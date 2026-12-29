// The roadmap as a reader sees it: the order to study in, and how its subjects and units lead to one another.
type Unit = {
  id: string
  title: string
  domain: string
  /** Domain and subject together, such as "physics/optics". */
  strand: string
  subject: string
  dependencies: string[]
}

export type RoadmapSubject<T extends Unit = Unit> = {
  id: string
  /** The last part of its address. */
  slug: string
  title: string
  units: T[]
  /** Subjects it grows from and leads to, the ones with the most links first. */
  from: string[]
  to: string[]
}

type Entry = { id: string; data: { domain: string; dependencies: string[]; follows?: string } }

/** One order for everything. Physics sets the pace, and mathematics comes just before the first unit that uses it. Give it
    hidden entries too, so that a unit keeps its place when those are shown one day. */
export function studyOrder<T extends Entry>(entries: T[]): T[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const before = ({ data }: T) =>
    [...data.dependencies, ...(data.follows ? [data.follows] : [])].flatMap((id) => byId.get(id) ?? [])

  /** The longest chain of units that leads to one. */
  const depths = new Map<string, number>()
  const depth = (entry: T): number => {
    const known = depths.get(entry.id)
    if (known !== undefined) return known
    depths.set(entry.id, 0)
    const found = Math.max(0, ...before(entry).map((other) => depth(other) + 1))
    depths.set(entry.id, found)
    return found
  }
  const nearestFirst = (list: T[]) => [...list].sort((a, b) => depth(a) - depth(b) || (a.id < b.id ? -1 : 1))

  const order = new Set<T>()
  const seen = new Set<T>()
  const take = (entry: T) => {
    if (seen.has(entry)) return
    seen.add(entry)
    for (const other of nearestFirst(before(entry))) take(other)
    order.add(entry)
  }
  const all = nearestFirst(entries)
  for (const entry of all) if (entry.data.domain === "physics") take(entry)
  for (const entry of all) take(entry)
  return [...order]
}

/** Every subject, in the order in which study first reaches it. */
export function getSubjects<T extends Unit>(units: T[], titles = new Map<string, string>()): RoadmapSubject<T>[] {
  const groups = Map.groupBy(units, ({ strand }) => strand)
  const ids = [...groups.keys()]
  const strandOf = new Map(units.map(({ id, strand }) => [id, strand]))
  const links = new Map(ids.map((id) => [id, { from: new Map<string, number>(), to: new Map<string, number>() }]))
  const add = (counts: Map<string, number> | undefined, id: string) => counts?.set(id, (counts.get(id) ?? 0) + 1)
  for (const { strand, dependencies } of units) {
    for (const dependency of dependencies) {
      const source = strandOf.get(dependency)
      if (!source || source === strand) continue
      add(links.get(strand)?.from, source)
      add(links.get(source)?.to, strand)
    }
  }

  const slugs = new Set<string>()
  return ids.map((id, index) => {
    const slug = id.split("/").at(-1) ?? id
    if (slugs.has(slug)) throw new Error(`Two roadmap subjects are called "${slug}"`)
    slugs.add(slug)
    const { from, to } = links.get(id) ?? { from: new Map(), to: new Map() }
    const own = groups.get(id) ?? []
    // Where the links run both ways, the order of study decides which subject comes first.
    const strongest = (counts: Map<string, number>, other: Map<string, number>, before: boolean) =>
      [...counts]
        .filter(([key]) => !other.has(key) || ids.indexOf(key) < index === before)
        .sort((a, b) => b[1] - a[1])
        .map(([key]) => key)
    return {
      id,
      slug,
      title: titles.get(id) ?? own[0].subject,
      units: own,
      from: strongest(from, to, true),
      to: strongest(to, from, false),
    }
  })
}

export const unitAddress = ({ id, strand }: { id: string; strand: string }) =>
  `/roadmap/${strand.split("/").at(-1)}/${id}`

/** Everything that comes before a unit, near and far, in study order. */
export function wayTo<T extends Unit>(units: T[], id: string): T[] {
  const byId = new Map(units.map((unit) => [unit.id, unit]))
  const found = new Set<string>()
  const waiting = [...(byId.get(id)?.dependencies ?? [])]
  for (let next = waiting.pop(); next; next = waiting.pop()) {
    if (found.has(next)) continue
    found.add(next)
    waiting.push(...(byId.get(next)?.dependencies ?? []))
  }
  return units.filter((unit) => found.has(unit.id))
}
