import assert from "node:assert/strict"
import { test } from "vitest"
import { noteText } from "../src/components/note/text.ts"

const figures = {
  ball: {
    title: "Ball",
    views: { drop: { title: "A dropped ball", note: "", description: "A ball hangs above the ground." } },
    controls: { height: { label: "Height", min: 1, max: 5, unit: " m" } },
    readouts: { time: "Time to fall" },
    parts: { ball: "The ball" },
  },
}
const source = "[^book]: Someone, [A book](https://example.org). The fall."
const data = {
  title: "Falling",
  description: "How things fall.",
  figure: "ball",
  reviewed: false,
}
const drawings = { ledge: "A stone on a ledge." }
const text = (body) => noteText(data, body, figures, drawings)
const step = (body) => `<Step view="drop">\n\n${body}\n\n</Step>`

test("a note reads as plain Markdown, with figures described and LaTeX kept", () => {
  const result = text(
    `${step(
      `Drop <Part name="ball">it</Part>.\n\n$$\nh = 5t^2\n$$\n\n<Control name="height" />\n\nIt takes <Value name="time" />[^book].\n\n<Guess question="How long?" options={["1 s", "2 s"]}>\n\nWatch.\n\n</Guess>`,
    )}\n\n${source}`,
  )
  assert.match(result, /^# Falling\n/)
  assert.match(result, /\*\*Figure: A dropped ball\.\*\* A ball hangs above the ground\./)
  assert.match(result, /Drop it\./)
  assert.match(result, /\$\$\nh = 5t\^2\n\$\$/)
  assert.match(result, /height \(1 m to 5 m\)/)
  assert.match(result, /\*\*Guess first: How long\?\*\*\n\n- 1 s\n- 2 s\n\nWatch\./)
  assert.match(result, /1\. Someone, \[A book\]\(https:\/\/example\.org\)\. The fall\./)
  assert.match(result, /\[1\]\./)
  assert.doesNotMatch(result, /\[\^|<[A-Z]/)
})

test.each([
  ["<Box>x</Box>", /no <Box>/],
  ['<Step view="throw">x</Step>', /has no view "throw"\. It has: drop/],
  ['<Step view="drop" kind="fact">x</Step>', /Unknown kind "fact"/],
  ['<Step view="drop" colour="red">x</Step>', /has no "colour"/],
  [step('<Part name="wall">x</Part>'), /no part "wall"/],
  ['<Part name="ball">x</Part>', /must sit inside/],
  [step("It falls[^film]."), /no source "film"/],
  [step('<Guess question="Why?" options={["one"]}>x</Guess>'), /Write the answers/],
  [step("{1 + 1}"), /code in braces/],
  ['<Label is="story" />', /Unknown mark "story"/],
  ['<Key role="formula">x</Key>', /Unknown role "formula"/],
  ['<Aside kind="law">x</Aside>', /needs both/],
  ['<Aside kind="fact" name="Falling">x</Aside>', /Unknown kind "fact"/],
  ['<Drawing name="cliff">x</Drawing>', /no drawing "cliff"\. There are: ledge/],
  ['<Term color="green">x</Term>', /Unknown color "green"/],
  ["<Term>x</Term>", /color/],
  ['import x from "y"', /can't import/],
])("%s is refused with a reason", (body, reason) => {
  assert.throws(() => text(body), reason)
})

test("plain text keeps the LaTeX of references, answers and titles", () => {
  const result = text(
    `See \\eqref{fall}.\n\n$$\nh = 5t^2 \\label{fall}\n$$\n\n<Callout title="When $v \\ll c$">\n\nIt holds.\n\n</Callout>\n\n<Guess question="Which?" options={["$\\\\frac12$", "$x_1$"]}>\n\nx\n\n</Guess>`,
  )
  assert.ok(result.includes("See \\eqref{fall}."), result)
  assert.ok(result.includes("h = 5t^2 \\label{fall}"), result)
  assert.ok(result.includes("**When $v \\ll c$.**"), result)
  assert.ok(result.includes("- $\\frac12$\n- $x_1$"), result)
})

test("sources are numbered in the order the reader meets them, and one that nothing points to comes last", () => {
  const list = ["one", "two", "three"].map((name) => `[^${name}]: Someone, [Book ${name}](https://example.org).`)
  const result = text(`It falls[^three][^one]. Again[^three].\n\n${list.join("\n\n")}`)
  assert.ok(
    result.includes("It falls [1] [2]. Again [1].") || result.includes("It falls \\[1] \\[2]. Again \\[1]."),
    result,
  )
  assert.match(result, /1\. Someone, \[Book three\].*\n2\. .*Book one.*\n3\. .*Book two/)
  assert.throws(() => text("A[^one].\n\n[^one]: A.\n\n[^one]: B."), /Two sources are called/)
})

test("labels, the margin, drawings and key equations keep their meaning as text", () => {
  const result = text(
    `<Label is="maths" />\n\n<Aside kind="phenomenon" name="Falling" drawing="ledge">It speeds up.</Aside>\n\nIt drops.\n\n<Key role="law" says="Without air.">\n\n$$\nh = 5t^2\n$$\n\n</Key>\n\n<Drawing name="ledge">A caption.</Drawing>`,
  )
  for (const part of [
    "The mathematics",
    "Falling",
    "phenomenon",
    "A stone on a ledge.",
    "It speeds up.",
    "Law",
    "Without air.",
    "h = 5t^2",
    "A caption.",
  ]) {
    assert.ok(result.includes(part), `${part} is missing from:\n${result}`)
  }
  assert.doesNotMatch(result, /<[A-Z]/)
})

test("words and terms in a colour read as plain words and plain LaTeX", () => {
  const result = text(`The <Term color="blue">squared term</Term> $\\blue{3x^2}$ wins.`)
  assert.match(result, /The squared term \$3x\^2\$ wins\./)
})
