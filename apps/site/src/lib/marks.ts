import type { FORMS, MARKS } from "@physica/content/note"

export type Mark = (typeof MARKS)[number] | "open"
type Form = (typeof FORMS)[number]

/** What each part of a note is called, and its drawing. The drawings carry the meaning along with the word. */
export const marks: Record<Mark, { name: string; sign: string }> = {
  question: {
    name: "The question",
    sign: '<circle cx="10" cy="10" r="7.5"/><path d="M7.8 8a2.2 2.2 0 1 1 3 2.1q-.8.4-.8 1.4M10 13.9v.1"/>',
  },
  try: { name: "Try it", sign: '<path d="M2 10h5M13 10h5"/><circle cx="10" cy="10" r="3"/>' },
  happens: { name: "What happens", sign: '<path d="M2 10q8-9 16 0-8 9-16 0Z"/><circle cx="10" cy="10" r="2.2"/>' },
  maths: { name: "The mathematics", sign: '<path d="M2 11h2.5l3 5.5L12 3.5h6"/>' },
  move: { name: "A move", sign: '<path d="M3 15.5V10h12M11.5 6 15.5 10l-4 4"/>' },
  limit: { name: "Where it stops", sign: '<path d="M2 10h9M14 4v12"/>' },
  check: { name: "Check yourself", sign: '<path d="M3.5 10.5 8 15l8.5-10"/>' },
  open: { name: "Left open", sign: '<path d="M2 10h7M11.5 10h2.5M16.5 10h1"/>' },
}

/** How a note of each kind goes about its topic, in words for the reader. */
export const forms: Record<Form, { name: string; way: string }> = {
  quantity: { name: "A quantity", way: "You handle the thing itself first, then put numbers on it." },
  law: { name: "A law", way: "You run the experiment, and the rule comes out of what you see." },
  derivation: { name: "A derivation", way: "Each line of the mathematics is tied to a part of the picture." },
  method: {
    name: "A method",
    way: "You start with a problem you can't solve yet, and take it apart one move at a time.",
  },
}

/** The marks a note uses, in the order a reader meets them. */
export const marksIn = (body = ""): Mark[] => {
  const found = [...body.matchAll(/<Step\s[^>]*mark="(\w+)"|<(LeftOpen)\b/g)]
  return [...new Set(found.map(([, mark, open]) => (open ? "open" : mark) as Mark))]
}
