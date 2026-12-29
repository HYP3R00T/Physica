export type SearchItemType = "article" | "note" | "roadmap"

export interface SearchItem {
  id: string
  type: SearchItemType
  url: string
  title: string
  /** Where on the website it belongs. */
  place: string
  description?: string
  tags: string[]
  body: string
}

export interface SearchIndex {
  items: SearchItem[]
}
