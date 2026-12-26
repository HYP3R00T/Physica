import { lessonText } from "@physica/content/lesson-text"
import { about } from "@physica/figures/about"
import type { APIRoute } from "astro"
import { getLessons, type Lesson } from "@/lib/lessons"

export async function getStaticPaths() {
  return (await getLessons()).map((lesson) => ({ params: { slug: lesson.slug }, props: { lesson } }))
}

/** The lesson as plain Markdown, for agents and anyone who wants the words alone. */
export const GET: APIRoute<{ lesson: Lesson }> = ({ props: { lesson } }) =>
  new Response(lessonText(lesson.data, lesson.body ?? "", about), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
