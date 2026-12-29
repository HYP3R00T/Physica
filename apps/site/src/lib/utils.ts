export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
}

export function estimateReadTime(text: string): number {
  const wordsPerMinute = 200
  const wordCount = text.split(/\s+/).length
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute))
}

/** Names in a sentence: "Algebra, Calculus and 2 more". */
export const listed = (names: string[], most = names.length) => {
  const shown = names.slice(0, most)
  if (names.length > most) shown.push(`${names.length - most} more`)
  const last = shown.pop() ?? ""
  return shown.length > 0 ? `${shown.join(", ")} and ${last}` : last
}
