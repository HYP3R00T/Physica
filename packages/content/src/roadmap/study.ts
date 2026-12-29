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

type Entry = { id: string; data: { domain: string; strand: string; dependencies: string[]; follows?: string } }

/** How many mathematics units may come at once before physics goes on. */
const PORTION = 7

/** One order for everything, which stays with a subject for as long as what it needs is there. Physics sets the pace, and
    mathematics comes in portions, just before the physics that uses it. Give it hidden entries too, so that a unit keeps its
    place when those are shown one day. */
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
  const all = [...entries].sort((a, b) => depth(a) - depth(b) || (a.id < b.id ? -1 : 1))
  const isPhysics = ({ data }: T) => data.domain === "physics"
  const subjectOf = ({ data }: T) => `${data.domain}/${data.strand}`

  const order = new Set<T>()
  /** What still has to come before a unit, near and far. */
  const missing = (entry: T) => {
    const found = new Set<T>()
    const visit = (other: T) => {
      for (const needed of before(other)) {
        if (order.has(needed) || found.has(needed)) continue
        found.add(needed)
        visit(needed)
      }
    }
    visit(entry)
    return found
  }
  /** Take these units, and stay with one subject among them for as long as it can go on. */
  let subject = ""
  const take = (units: Iterable<T>) => {
    const waiting = new Set(units)
    while (waiting.size > 0) {
      const ready = all.filter((entry) => waiting.has(entry) && before(entry).every((other) => order.has(other)))
      const next = ready.find((entry) => subjectOf(entry) === subject) ?? ready[0]
      if (!next) throw new Error("Circular roadmap")
      subject = subjectOf(next)
      order.add(next)
      waiting.delete(next)
    }
  }

  let current = ""
  for (;;) {
    const open = all.filter((entry) => isPhysics(entry) && !order.has(entry) && ![...missing(entry)].some(isPhysics))
    const next = open.find((entry) => subjectOf(entry) === current) ?? open[0]
    if (!next) break
    current = subjectOf(next)
    // How far this subject can go before it needs another part of physics, or too much mathematics at once.
    const run = new Set<T>()
    const maths = new Set<T>()
    for (const entry of all) {
      if (subjectOf(entry) !== current || order.has(entry)) continue
      const needed = [...missing(entry)]
      if (needed.some((other) => isPhysics(other) && !run.has(other))) continue
      const more = new Set([...maths, ...needed.filter((other) => !isPhysics(other))])
      if (run.size > 0 && more.size > PORTION) break
      run.add(entry)
      for (const other of more) maths.add(other)
    }
    take(maths)
    take(run)
  }
  take(all.filter((entry) => !order.has(entry)))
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
    if (slug === "units")
      throw new Error('"units" is the address of the page with every unit, so no subject can have it')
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
