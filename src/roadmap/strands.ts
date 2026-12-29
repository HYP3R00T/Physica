// The roadmap as a drawing: each subject is a line that runs down beside the units, from its first unit to the last unit that
// uses it. This works out where the lines stand and where one bends into another.
import { studyOrder } from "./study.ts"

type Unit = { id: string; domain: string; strand: string; dependencies: string[] }

/** Units of one subject that are studied one after another. */
export type Passage<T extends Unit = Unit> = {
  strand: string
  units: T[]
  /** The row of its first unit. */
  first: number
}

export type Strand = {
  id: string
  /** Its place across the drawing, counted from the left. */
  lane: number
  /** The rows of its first unit and of the last unit that uses it. */
  first: number
  last: number
  /** Whether that last unit is one of another subject. */
  isLent: boolean
}

/** A strand bends into a unit of another subject. */
export type Join = {
  /** The last unit of the other subject that this one needs. */
  from: string
  to: string
  row: number
  /** Whether it is the first from that subject in the passage. */
  isFirst: boolean
}

/** Mathematics stands on the left and physics on the right. Subjects that never meet may share a place. */
export function drawStrands<T extends Unit>(units: T[]) {
  const rows = new Map(units.map(({ id }, row) => [id, row]))
  const passages: Passage<T>[] = []
  const strands = new Map<string, Strand & { isMaths: boolean }>()
  const joins: Join[] = []
  let met = new Set<string>()
  for (const [row, unit] of units.entries()) {
    const passage = passages.at(-1)
    if (passage?.strand === unit.strand) passage.units.push(unit)
    else {
      passages.push({ strand: unit.strand, units: [unit], first: row })
      met = new Set()
    }
    const own = strands.get(unit.strand)
    if (own) Object.assign(own, { last: row, isLent: false })
    else {
      const isMaths = unit.domain === "mathematics"
      strands.set(unit.strand, { id: unit.strand, lane: 0, first: row, last: row, isLent: false, isMaths })
    }

    const nearest = new Map<string, number>()
    for (const id of unit.dependencies) {
      const needed = rows.get(id)
      if (needed === undefined || needed >= row) continue
      const { strand } = units[needed]
      if (strand !== unit.strand) nearest.set(strand, Math.max(needed, nearest.get(strand) ?? 0))
    }
    for (const [strand, needed] of nearest) {
      const other = strands.get(strand)
      if (other) Object.assign(other, { last: row, isLent: true })
      joins.push({ from: units[needed].id, to: unit.id, row, isFirst: !met.has(strand) })
      met.add(strand)
    }
  }

  const all = [...strands.values()]
  const bends = joins
    .filter(({ isFirst }) => isFirst)
    .map(({ from, to, row }) => {
      const ends = [from, to].map((id) => strands.get(units[rows.get(id) ?? 0].strand) ?? all[0])
      return { ends, row }
    })
  /** Give each the first place that is free, working outwards from the middle, and count what the lines then cross. */
  const place = (order: Strand[][]) => {
    const [left, right] = order.map((side) => {
      const lanes: Strand[][] = []
      for (const strand of side) {
        const free = lanes.findIndex((lane) =>
          lane.every((o) => o.first > strand.last + 1 || o.last < strand.first - 1),
        )
        strand.lane = free < 0 ? lanes.length : free
        lanes[strand.lane] = [...(lanes[strand.lane] ?? []), strand]
      }
      return lanes.length
    })
    for (const strand of order[0]) strand.lane = left - 1 - strand.lane
    for (const strand of order[1]) strand.lane += left
    let cost = (left + right) * 6
    for (const { ends, row } of bends) {
      const [low, high] = ends.map(({ lane }) => lane).sort((a, b) => a - b)
      cost += (high - low) * 0.3
      for (const { lane, first, last } of all) if (lane > low && lane < high && first <= row && last >= row) cost += 1
    }
    return { cost, lanes: left + right }
  }

  // Trade places two at a time for as long as that makes the drawing clearer.
  const order = [all.filter(({ isMaths }) => isMaths), all.filter(({ isMaths }) => !isMaths)]
  let best = place(order).cost
  for (let isBetter = true; isBetter; ) {
    isBetter = false
    for (const side of order) {
      for (let a = 0; a < side.length; a++) {
        for (let b = a + 1; b < side.length; b++) {
          const swap = () => ([side[a], side[b]] = [side[b], side[a]])
          swap()
          const { cost } = place(order)
          if (cost < best - 1e-9) {
            best = cost
            isBetter = true
          } else swap()
        }
      }
    }
  }
  const { lanes } = place(order)
  return { passages, strands: all.map(({ isMaths: _, ...strand }): Strand => strand), joins, lanes }
}

type Subject = { id: string; slug: string; title: string; from: string[]; units: unknown[] }

/** The subjects alone, each below the ones it grows from. Its strongest link is always there. Of the others, those that another
    one already carries are left out: optics grows from waves, but by way of electromagnetism. */
export function drawSubjects<T extends Subject>(subjects: T[]) {
  const byId = new Map(subjects.map((subject) => [subject.id, subject]))
  const reach = (id: string, found = new Set<string>()): Set<string> => {
    for (const other of byId.get(id)?.from ?? []) {
      if (found.has(other)) continue
      found.add(other)
      reach(other, found)
    }
    return found
  }
  const entries = subjects.map((subject) => {
    const [domain] = subject.id.split("/")
    const dependencies = subject.from.filter(
      (id, index) => index === 0 || !subject.from.some((other) => other !== id && reach(other).has(id)),
    )
    return { id: subject.id, subject, data: { domain, strand: subject.id, dependencies } }
  })
  const rows = studyOrder(entries).map(({ id, subject, data }) => ({ ...data, id, subject }))
  return { rows, ...drawStrands(rows) }
}
