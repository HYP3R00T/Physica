import type { APIRoute } from "astro"
import { getNotes } from "@/lib/notes"

/** What the studio needs to know about every note. The build adds a version to each and one file with its page. */
export const GET: APIRoute = async () => {
  const notes = (await getNotes()).map(({ slug, unit, data }) => ({
    slug,
    title: data.title,
    description: data.description,
    state: data.state,
    unit: unit.id,
    needs: data.needs,
    follows: data.follows,
    leadsTo: data.leadsTo,
    check: data.check,
  }))
  return new Response(JSON.stringify({ notes }))
}
