import type Fuse from "fuse.js"
import type { IFuseOptions } from "fuse.js"
import type { SearchItem } from "./types"

export const filters = [
  { value: "all", label: "Everything" },
  { value: "note", label: "Notes" },
  { value: "roadmap", label: "Roadmap" },
  { value: "article", label: "Articles" },
]

/** The most results to show at once. */
const MOST = 24

export const options: IFuseOptions<SearchItem> = {
  keys: [
    { name: "title", weight: 0.6 },
    { name: "place", weight: 0.15 },
    { name: "tags", weight: 0.1 },
    { name: "description", weight: 0.1 },
    { name: "body", weight: 0.05 },
  ],
  useTokenSearch: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  threshold: 0.35,
}

/** Pages with these very words in their names come first, then pages that say them. Only when no page does is it worth
    looking for words that are merely close, as when one is misspelt. */
export function find(items: SearchItem[], fuse: Fuse<SearchItem>, query: string): SearchItem[] {
  /** "Black-hole" and "black hole" are the same to a reader. */
  const plain = (text: string) => ` ${text.toLowerCase().replace(/[\s-]+/g, " ")}`
  const words = plain(query).trim().split(" ")
  const holds = (text: string) => words.every((word) => plain(text).includes(` ${word}`))
  const named = items.filter(({ title }) => holds(title))
  const saying = items.filter(({ title, place, description, tags, body }) =>
    holds([title, place, description, ...tags, body].join(" ")),
  )
  const exact = [...new Set([...named, ...saying])]
  return exact.length > 0 ? exact : fuse.search(query).map(({ item }) => item)
}

/** The best matches for one filter, in the groups they are shown in. */
export function group(matches: SearchItem[], filter: string) {
  const wanted = filter === "all" ? matches : matches.filter((item) => item.type === filter)
  const shown = wanted.slice(0, MOST)
  const groups = filters
    .slice(1)
    .map(({ value, label }) => ({ label, items: shown.filter((item) => item.type === value) }))
    .filter(({ items }) => items.length > 0)
  return { groups, shown: shown.length, total: wanted.length }
}
