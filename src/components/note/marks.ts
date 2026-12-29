/** What a part of a note does for the reader, in the order a note usually has them. */
export const MARKS = ["question", "try", "happens", "idea", "maths", "means", "limit", "check"] as const

export type Mark = (typeof MARKS)[number] | "open"

/** What each part of a note is called, and its drawing. The drawings carry the meaning along with the word. */
export const marks: Record<Mark, { name: string; sign: string }> = {
  question: {
    name: "The question",
    sign: '<circle cx="10" cy="10" r="7.5"/><path d="M7.8 8a2.2 2.2 0 1 1 3 2.1q-.8.4-.8 1.4M10 13.9v.1"/>',
  },
  try: { name: "Try it", sign: '<path d="M2 10h5M13 10h5"/><circle cx="10" cy="10" r="3"/>' },
  happens: { name: "What happens", sign: '<path d="M2 10q8-9 16 0-8 9-16 0Z"/><circle cx="10" cy="10" r="2.2"/>' },
  idea: {
    name: "The idea",
    sign: '<circle cx="10" cy="10" r="2.2"/><path d="M10 2.5v2.8M10 14.7v2.8M2.5 10h2.8M14.7 10h2.8"/>',
  },
  maths: { name: "The mathematics", sign: '<path d="M2 11h2.5l3 5.5L12 3.5h6"/>' },
  means: { name: "What it means", sign: '<path d="M2.5 7.5h10M2.5 12.5h10M11 4l6 6-6 6"/>' },
  limit: { name: "Where it stops", sign: '<path d="M2 10h9M14 4v12"/>' },
  check: { name: "Check yourself", sign: '<path d="M3.5 10.5 8 15l8.5-10"/>' },
  open: { name: "Left open", sign: '<path d="M2 10h7M11.5 10h2.5M16.5 10h1"/>' },
}
