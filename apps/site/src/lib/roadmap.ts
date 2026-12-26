import type { CollectionEntry } from "astro:content"
import { getCollection } from "astro:content"
import { buildRoadmap, type OverviewData, type SegmentData } from "@physica/content/roadmap"

export type RoadmapEntry = CollectionEntry<"roadmap"> & { data: SegmentData }
export type RoadmapOverviewEntry = CollectionEntry<"roadmap"> & { data: OverviewData }

export async function getRoadmap() {
  const [all, learning] = await Promise.all([getCollection("roadmap"), getCollection("learning")])
  return buildRoadmap(all, learning)
}
