import { type LearningEntry, mapRoadmapModules } from "../lessons.ts"
import type { RoadmapData } from "../schemas.ts"
import { getRoadmapStrands } from "./strands.ts"
import { getVisibleRoadmap, validateRoadmap } from "./validation.ts"

export * from "./domain.ts"
export * from "./geometry.ts"
export * from "./identity.ts"
export * from "./strands.ts"
export * from "./validation.ts"

type ContentEntry = { id: string; data: RoadmapData }
export type SegmentData = Extract<RoadmapData, { overview: false }>
export type OverviewData = Extract<RoadmapData, { overview: true }>
type SegmentEntry<T extends ContentEntry> = T & { data: SegmentData }
type OverviewEntry<T extends ContentEntry> = T & { data: OverviewData }

export type RoadmapSegment = Omit<SegmentData, "hide" | "subject"> & { id: string; subject: string }

const isSegment = <T extends ContentEntry>(entry: T): entry is SegmentEntry<T> => !entry.data.overview
const isShownOverview = <T extends ContentEntry>(entry: T): entry is OverviewEntry<T> =>
  entry.data.overview && !entry.data.hide && Boolean(entry.data.title && entry.data.strand)

/** Check the roadmap's files, put them in reading order and join them to the modules that teach them. */
export function buildRoadmap<T extends ContentEntry, L extends LearningEntry>(all: T[], learning: L[]) {
  const segmentEntries = all.filter(isSegment)
  const overviews = all.filter(isShownOverview)
  const overviewKeys = new Set<string>()
  const visibleEntries = getVisibleRoadmap(segmentEntries)
  const strandKeys = new Set(visibleEntries.map(({ data }) => `${data.domain}/${data.strand}`))
  for (const { data } of overviews) {
    const key = `${data.domain}/${data.strand}`
    if (overviewKeys.has(key)) throw new Error(`Duplicate roadmap overview for ${key}`)
    if (!strandKeys.has(key)) throw new Error(`Roadmap overview references unknown strand ${key}`)
    overviewKeys.add(key)
  }
  const modulesBySegment = mapRoadmapModules(learning, segmentEntries)
  const entries = validateRoadmap(visibleEntries)
  const segments: RoadmapSegment[] = entries.map(({ id, data }) => {
    const { hide: _hide, ...metadata } = data
    return {
      ...metadata,
      id,
      strand: `${data.domain}/${data.strand}`,
      subject: data.subject ?? data.strand.replaceAll("-", " ").replace(/^./, (letter) => letter.toUpperCase()),
    }
  })
  return { entries, segments, strands: getRoadmapStrands(segments), overviews, modulesBySegment }
}
