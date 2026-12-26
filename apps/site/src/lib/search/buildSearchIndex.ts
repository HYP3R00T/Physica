import { getCollection } from "astro:content"
import { lessonText } from "@physica/content/lesson-text"
import {
  getModuleFolder,
  getModuleSlug,
  getNoteSlug,
  getVisibleLearning,
  isModule,
  validateContent,
} from "@physica/content/lessons"
import { about } from "@physica/figures/about"
import { getLessons } from "@/lib/lessons"
import { getRoadmap } from "@/lib/roadmap"
import type { SearchIndex, SearchItem, SearchItemType } from "@/lib/search/types"
import type { LearningEntry } from "@/lib/types"

const searchableBody = (entry: LearningEntry) => {
  if (!("body" in entry) || typeof entry.body !== "string") return ""
  return entry.body.replace(/\s+/g, " ").trim()
}

const entryUrl = (entry: LearningEntry) => (isModule(entry) ? `/${getModuleSlug(entry)}` : `/${getNoteSlug(entry)}`)

const entryType = (entry: LearningEntry): SearchItemType => (isModule(entry) ? "module" : "note")

export async function buildSearchIndex(): Promise<SearchIndex> {
  const entries = getVisibleLearning(await getCollection("learning"))
  const modules = entries.filter(isModule)
  const modulesByFolder = new Map(modules.map((module) => [getModuleFolder(module), module]))

  validateContent(entries)

  const items: SearchItem[] = []

  for (const entry of entries) {
    const module = isModule(entry) ? entry : modulesByFolder.get(getModuleFolder(entry))
    if (!module) continue

    const type = entryType(entry)
    const url = entryUrl(entry)

    items.push({
      id: `${type}:${entry.id}`,
      type,
      url,
      title: entry.data.title,
      moduleTitle: module.data.title,
      description: entry.data.description,
      tags: entry.data.tags,
      body: searchableBody(entry),
    })
  }

  for (const { slug, unit, data, body } of await getLessons()) {
    items.push({
      id: `lesson:${slug}`,
      type: "note",
      url: `/lessons/${slug}`,
      title: data.title,
      moduleTitle: unit.title,
      description: data.description,
      tags: [unit.id],
      body: lessonText(data, body ?? "", about).replace(/\s+/g, " "),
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
      moduleTitle: "Articles",
      description: post.data.description,
      tags: post.data.tags,
      body: post.body?.replace(/\s+/g, " ").trim() ?? "",
    })
  }
  const { entries: roadmapEntries, segments } = await getRoadmap()
  const bodies = new Map(roadmapEntries.map(({ id, body }) => [id, body ?? ""]))
  for (const segment of segments) {
    items.push({
      id: `roadmap:${segment.id}`,
      type: "roadmap",
      url: `/roadmap#segment-${segment.id}`,
      title: segment.title,
      moduleTitle: segment.subject,
      description: segment.subject,
      tags: [segment.domain, segment.strand, segment.id],
      body: (bodies.get(segment.id) ?? "").replace(/\s+/g, " ").trim(),
    })
  }
  return { items }
}
