import { type LearningEntry, mapRoadmapModules } from "../lessons.ts"
import type { RoadmapData } from "../schemas.ts"
import { getSubjects, studyOrder } from "./study.ts"
import { getVisibleRoadmap, validateRoadmap } from "./validation.ts"

export * from "./browser.ts"
export * from "./domain.ts"
export * from "./everyday.ts"
export * from "./strands.ts"
export * from "./study.ts"
export * from "./topics.ts"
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

/** Check the roadmap's files, put them in study order and join them to the modules that teach them. */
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
  const place = new Map(studyOrder(segmentEntries).map(({ id }, index) => [id, index]))
  const entries = validateRoadmap(visibleEntries).sort((a, b) => (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0))
  const segments: RoadmapSegment[] = entries.map(({ id, data }) => {
    const { hide: _hide, ...metadata } = data
    return {
      ...metadata,
      id,
      strand: `${data.domain}/${data.strand}`,
      subject: data.subject ?? data.strand.replaceAll("-", " ").replace(/^./, (letter) => letter.toUpperCase()),
    }
  })
  const titles = new Map(overviews.map(({ data }) => [`${data.domain}/${data.strand}`, data.title]))
  return { entries, segments, subjects: getSubjects(segments, titles), overviews, modulesBySegment }
}
