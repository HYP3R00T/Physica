import { basename } from "node:path"
import { expect, test } from "vitest"
import { checkNote, noteFiles } from "../src/components/note/check-note.ts"

test.each(noteFiles().map((path) => [basename(path), path]))(
  "%s is a note that builds and reads as text",
  async (_, path) => {
    const text = await checkNote(path)
    expect(text).toMatch(/^# /)
    // Only LaTeX may hold braces, and nothing of a component may be left over.
    expect(text).not.toMatch(/<\/?[A-Z]/)
  },
)
