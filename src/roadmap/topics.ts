export type Topic = { title: string; slug: string; points: string[] }

/** A topic's name inside its unit's address. */
export const topicSlug = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

const plain = (text: string) =>
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`$]/g, "")
    .trim()

/** The topics listed in a unit's Markdown, with the points under each, for search. */
export function readTopics(body: string): Topic[] {
  const topics: Topic[] = []
  for (const line of body.split(/\r?\n/)) {
    const topic = line.match(/^- \[[ x]\] (.+)$/i)
    const point = line.match(/^\s+- (.+)$/)
    if (topic) topics.push({ title: plain(topic[1]), slug: topicSlug(plain(topic[1])), points: [] })
    else if (point) topics.at(-1)?.points.push(plain(point[1]))
  }
  return topics
}
