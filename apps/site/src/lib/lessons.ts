import { type CollectionEntry, getCollection } from "astro:content"
import { unitAddress } from "@physica/content/roadmap"
import { getRoadmap } from "./roadmap"

export type Lesson = CollectionEntry<"lessons"> & {
  slug: string
  unit: { id: string; title: string; subject: string; href: string }
}

/** Every lesson with its place on the roadmap. The file name is the lesson's permanent name and address. */
export async function getLessons(): Promise<Lesson[]> {
  const [entries, { segments }] = await Promise.all([getCollection("lessons"), getRoadmap()])
  const units = new Map(segments.map((segment) => [segment.id, segment]))
  const seen = new Map<string, string>()
  const lessons = entries.map((entry) => {
    const [folder, slug, ...rest] = entry.id.split("/")
    const unit = units.get(folder)
    if (!slug || rest.length)
      throw new Error(`Lesson "${entry.id}" must sit in one folder: <roadmap unit>/<lesson>.mdx`)
    if (!unit) throw new Error(`Lesson "${entry.id}": the roadmap has no unit "${folder}"`)
    if (seen.has(slug)) throw new Error(`Two lessons share the name "${slug}": ${seen.get(slug)} and ${entry.id}`)
    seen.set(slug, entry.id)
    return { ...entry, slug, unit: { id: unit.id, title: unit.title, subject: unit.subject, href: unitAddress(unit) } }
  })
  for (const { id, data } of lessons) {
    if (data.follows && !seen.has(data.follows))
      throw new Error(`Lesson "${id}" follows "${data.follows}", which doesn't exist`)
  }
  return lessons
}

/** A lesson's neighbour: a link once that lesson exists, and plain words until then. */
export const neighbour = (lessons: Lesson[], name: string) => {
  const lesson = lessons.find(({ slug }) => slug === name)
  return lesson ? { title: lesson.data.title, href: `/lessons/${lesson.slug}` } : { title: name }
}
