import type { APIRoute } from "astro"
import { noteText } from "@/components/note/text"
import { about } from "@/figures/about"
import { described } from "@/figures/drawings"
import { getNotes, type Note } from "@/lib/notes"

export async function getStaticPaths() {
  return (await getNotes()).map((note) => ({ params: { slug: note.slug }, props: { note } }))
}

/** The note as plain Markdown, for agents and anyone who wants the words alone. */
export const GET: APIRoute<{ note: Note }> = ({ props: { note } }) =>
  new Response(noteText(note.data, note.body ?? "", about, described), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
