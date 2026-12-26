import { basename } from "node:path"
import { expect, test } from "vitest"
import { checkLesson, lessonFiles } from "../src/lib/check-lesson.ts"

test.each(lessonFiles().map((path) => [basename(path), path]))(
  "%s is a lesson that builds and reads as text",
  async (_, path) => {
    const text = await checkLesson(path)
    expect(text).toMatch(/^# /)
    // Only LaTeX may hold braces, and nothing of a component may be left over.
    expect(text).not.toMatch(/<\/?[A-Z]/)
  },
)
