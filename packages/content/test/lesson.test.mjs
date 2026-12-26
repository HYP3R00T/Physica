import assert from "node:assert/strict"
import { test } from "vitest"
import { lessonText } from "../src/lesson/text.ts"

const figures = {
  ball: {
    title: "Ball",
    views: { drop: { title: "A dropped ball", note: "", description: "A ball hangs above the ground." } },
    controls: { height: { label: "Height", min: 1, max: 5, unit: " m" } },
    readouts: { time: "Time to fall" },
    parts: { ball: "The ball" },
  },
}
const source = { id: "book", by: "Someone", title: "A book", url: "https://example.org", supports: "The fall." }
const data = {
  title: "Falling",
  description: "How things fall.",
  figure: "ball",
  state: "draft",
  needs: ["Speed"],
  leadsTo: [],
  sources: [source],
  notes: ["Private to authors"],
  leftOpen: "Also private",
}
const text = (body) => lessonText(data, body, figures)
const step = (body) => `<Step view="drop">\n\n${body}\n\n</Step>`

test("a lesson reads as plain Markdown, with figures described and LaTeX kept", () => {
  const result = text(
    step(
      `Drop <Part name="ball">it</Part>.\n\n$$\nh = 5t^2\n$$\n\n<Control name="height" />\n\nIt takes <Value name="time" /> <Cite source="book" />.\n\n<Guess question="How long?" options={["1 s", "2 s"]}>\n\nWatch.\n\n</Guess>`,
    ),
  )
  assert.match(result, /^# Falling\n/)
  assert.match(result, /\*\*Figure: A dropped ball\.\*\* A ball hangs above the ground\./)
  assert.match(result, /Drop it\./)
  assert.match(result, /\$\$\nh = 5t\^2\n\$\$/)
  assert.match(result, /height \(1 m to 5 m\)/)
  assert.match(result, /\*\*Guess first: How long\?\*\*\n\n- 1 s\n- 2 s\n\nWatch\./)
  assert.match(result, /1\. Someone, \[A book\]\(https:\/\/example\.org\)\. The fall\./)
  assert.doesNotMatch(result, /private|<[A-Z]/i)
})

test.each([
  ["<Box>x</Box>", /no <Box>/],
  ['<Step view="throw">x</Step>', /has no view "throw"\. It has: drop/],
  ['<Step view="drop" kind="fact">x</Step>', /Unknown kind "fact"/],
  ['<Step view="drop" colour="red">x</Step>', /has no "colour"/],
  [step('<Part name="wall">x</Part>'), /no part "wall"/],
  ['<Part name="ball">x</Part>', /must sit inside/],
  [step('<Cite source="film" />'), /no source "film"/],
  [step('<Guess question="Why?" options={["one"]}>x</Guess>'), /Write the answers/],
  [step("{1 + 1}"), /code in braces/],
  ['import x from "y"', /can't import/],
])("%s is refused with a reason", (body, reason) => {
  assert.throws(() => text(body), reason)
})
