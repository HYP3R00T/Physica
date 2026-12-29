import type { CollectionEntry } from "astro:content"
import { getCollection } from "astro:content"
import {
  buildRoadmap,
  type OverviewData,
  type RoadmapSegment,
  type RoadmapSubject,
  type SegmentData,
} from "@physica/content/roadmap"

export type RoadmapEntry = CollectionEntry<"roadmap"> & { data: SegmentData }
export type RoadmapOverviewEntry = CollectionEntry<"roadmap"> & { data: OverviewData }
export type Subject = RoadmapSubject<RoadmapSegment>

const build = async () => {
  const [all, learning] = await Promise.all([getCollection("roadmap"), getCollection("learning")])
  return buildRoadmap(all, learning)
}
let built: ReturnType<typeof build> | undefined

/** The whole roadmap. Hundreds of pages ask for it, so a build works it out once. */
export const getRoadmap = () => {
  if (import.meta.env.DEV) return build()
  built ??= build()
  return built
}
