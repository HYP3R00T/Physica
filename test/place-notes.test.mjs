import assert from "node:assert/strict"
import { test } from "vitest"
import { placeNotes } from "../src/lib/place-notes.ts"

const units = [
  {
    id: "motion",
    topics: [
      { slug: "speed", points: ["Average speed"] },
      { slug: "velocity", points: ["Direction"] },
    ],
  },
  { id: "waves", topics: [{ slug: "sound", points: [] }] },
]
const note = (id, topics, data = {}) => ({ id, data: { topics, hide: false, ...data } })

test("notes come in the order of the roadmap, and hidden ones stay out", () => {
  const placed = placeNotes(
    [
      note("waves/hearing", ["sound"]),
      note("motion/arrows", ["velocity"]),
      note("motion/how-fast", ["speed"]),
      note("motion/idea", [], { hide: true }),
    ],
    units,
  )
  assert.deepEqual(
    placed.map(({ slug, unit }) => [slug, unit.id]),
    [
      ["how-fast", "motion"],
      ["arrows", "motion"],
      ["hearing", "waves"],
    ],
  )
})

test.each([
  [[note("how-fast", ["speed"])], /must sit in one folder/],
  [[note("motion/deep/how-fast", ["speed"])], /must sit in one folder/],
  [[note("heat/how-hot", ["speed"])], /no unit "heat"/],
  [[note("motion/how-fast", ["sound"])], /no topic "sound"\. It has: speed, velocity/],
  [[note("motion/how-fast", [])], /must name the topics/],
  [[note("motion/one", ["speed"]), note("motion/two", ["speed"])], /has two notes/],
  [[note("motion/one", ["speed"]), note("waves/one", ["sound"])], /share the name "one"/],
  [[note("motion/one", ["speed"], { parts: { Direction: "x" } })], /no point "Direction"\. They have: Average speed/],
  [[note("motion/one", ["speed"], { follows: "zero" })], /follows "zero"/],
])("a note in the wrong place stops the build with a reason", (entries, reason) => {
  assert.throws(() => placeNotes(entries, units), reason)
})
