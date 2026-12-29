import { type CollectionEntry, getCollection } from "astro:content"
import { type Placed, placeNotes } from "@physica/content/notes"
import { readTopics, unitAddress } from "@physica/content/roadmap"
import { getRoadmap, type Subject } from "./roadmap"

type Unit = { id: string; title: string; href: string; topics: string[]; subject: Subject }
export type Note = Placed<CollectionEntry<"notes">, Unit>

const place = async (): Promise<Note[]> => {
  const [notes, { entries, segments, subjects }] = await Promise.all([getCollection("notes"), getRoadmap()])
  const byId = new Map(subjects.map((subject) => [subject.id, subject]))
  const units = segments.flatMap((unit, index) => {
    const subject = byId.get(unit.strand)
    const topics = readTopics(entries[index].body ?? "").map(({ slug }) => slug)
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

/** A page before or after a note: a link once that note exists, and plain words until then. */
export type Neighbour = { title: string; href?: string }
export const neighbour = (notes: Note[], name: string): Neighbour => {
  const note = notes.find(({ slug }) => slug === name)
  return note ? { title: note.data.title, href: noteAddress(note) } : { title: name }
}
