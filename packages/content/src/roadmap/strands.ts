export type RoadmapStrand = { id: string }

export function getRoadmapStrands(segments: { strand: string }[]): RoadmapStrand[] {
  return [...new Set(segments.map(({ strand }) => strand))].map((id) => ({ id }))
}
