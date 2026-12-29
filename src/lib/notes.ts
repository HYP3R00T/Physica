import { type CollectionEntry, getCollection } from "astro:content"
import { readTopics, type Topic, unitAddress } from "@/roadmap"
import { getRoadmap, type Subject } from "@/roadmap/load"
import { type Placed, placeNotes } from "./place-notes"

type Unit = { id: string; title: string; href: string; topics: Topic[]; subject: Subject }
export type Note = Placed<CollectionEntry<"notes">, Unit>

const place = async (): Promise<Note[]> => {
  const [notes, { entries, segments, subjects }] = await Promise.all([getCollection("notes"), getRoadmap()])
  const byId = new Map(subjects.map((subject) => [subject.id, subject]))
  const units = segments.flatMap((unit, index) => {
    const subject = byId.get(unit.strand)
    const topics = readTopics(entries[index].body ?? "")
    return subject ? [{ id: unit.id, title: unit.title, href: unitAddress(unit), topics, subject }] : []
  })
  return placeNotes(notes, units)
}
let placed: ReturnType<typeof place> | undefined

/** Every note with its place on the roadmap, in the order to read them. Hundreds of pages ask, so a build works it out once. */
export const getNotes = () => {
  if (import.meta.env.DEV) return place()
  placed ??= place()
  return placed
}

export const noteAddress = ({ slug }: { slug: string }) => `/notes/${slug}`
