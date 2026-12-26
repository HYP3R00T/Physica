import type { IFuseOptions } from "fuse.js"
import type { SearchItem } from "./types"

export const filters = [
  { value: "all", label: "Everything" },
  { value: "learn", label: "Lessons and notes" },
  { value: "roadmap", label: "Roadmap" },
  { value: "article", label: "Articles" },
]

/** The most results to show at once. */
const MOST = 24

export const options: IFuseOptions<SearchItem> = {
  keys: [
    { name: "title", weight: 0.6 },
    { name: "moduleTitle", weight: 0.15 },
    { name: "tags", weight: 0.1 },
    { name: "description", weight: 0.1 },
    { name: "body", weight: 0.05 },
  ],
  useTokenSearch: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  threshold: 0.35,
}

const groupOf = ({ type }: SearchItem) => (type === "article" || type === "roadmap" ? type : "learn")

/** The best matches for one filter, in the groups they are shown in. */
export function group(matches: SearchItem[], filter: string) {
  const wanted = filter === "all" ? matches : matches.filter((item) => groupOf(item) === filter)
  const shown = wanted.slice(0, MOST)
  const groups = filters
    .slice(1)
    .map(({ value, label }) => ({ label, items: shown.filter((item) => groupOf(item) === value) }))
    .filter(({ items }) => items.length > 0)
  return { groups, shown: shown.length, total: wanted.length }
}
