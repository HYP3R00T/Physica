import { getCollection } from "astro:content"
import { noteText } from "@physica/content/note-text"
import { readTopics, unitAddress } from "@physica/content/roadmap"
import { about } from "@physica/figures/about"
import { described } from "@physica/figures/drawings"
import { getNotes, noteAddress } from "@/lib/notes"
import { getRoadmap } from "@/lib/roadmap"
import type { SearchIndex, SearchItem } from "@/lib/search/types"

export async function buildSearchIndex(): Promise<SearchIndex> {
  const items: SearchItem[] = []

  for (const note of await getNotes()) {
    const { slug, unit, data, body } = note
    items.push({
      id: `note:${slug}`,
      type: "note",
      url: noteAddress(note),
      title: data.title,
      place: unit.title,
      description: data.description,
      tags: data.tags,
      body: noteText(data, body ?? "", about, described).replace(/\s+/g, " "),
    })
  }

  const posts = await getCollection("posts", ({ data }) => !data.draft)
  for (const post of posts) {
    const url = `/post/${post.id}`
    items.push({
      id: `article:${post.id}`,
      type: "article",
      url,
      title: post.data.title,
      place: "Articles",
      description: post.data.description,
      tags: post.data.tags,
      body: post.body?.replace(/\s+/g, " ").trim() ?? "",
    })
  }
  const { entries: units, segments, subjects } = await getRoadmap()
  for (const { id, slug, title, units } of subjects) {
    const about = `${units.length} units`
    items.push({
      id: `subject:${id}`,
      type: "roadmap",
      url: `/roadmap/${slug}`,
      title,
      place: about,
      tags: [],
      body: "",
    })
  }
  const names = new Map(subjects.map(({ id, title }) => [id, title]))
  for (const [index, segment] of segments.entries()) {
    const url = unitAddress(segment)
    const subject = names.get(segment.strand) ?? segment.subject
    items.push({
      id: `unit:${segment.id}`,
      type: "roadmap",
      url,
      title: segment.title,
      place: subject,
      tags: [],
      body: "",
    })
    for (const { title, slug, points } of readTopics(units[index].body ?? "")) {
      const id = `topic:${segment.id}#${slug}`
      const place = `${subject}, ${segment.title}`
      items.push({
        id,
        type: "roadmap",
        url: `${url}#${slug}`,
        title,
        place,
        tags: [],
        body: points.join(". "),
      })
    }
  }
  return { items }
}
