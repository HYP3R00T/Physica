type Place = { id: string; strand: string }

/** The roadmap was one page until December 2026. This turns an address from then, such as "?subject=optics" or
    "#segment-oscillations", into the page that holds the same thing now. */
export function forwardRoadmap(search: string, hash: string, units: Place[]): string | undefined {
  let decoded = ""
  try {
    decoded = decodeURIComponent(hash)
  } catch {
    // Not an address that this site ever wrote.
  }
  const [, name, part] = decoded.match(/^#segment-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:--(.*))?$/i) ?? []
  const unit = units.find(({ id }) => id === name?.toLowerCase())
  if (unit) return `/roadmap/${unit.strand.split("/").at(-1)}/${unit.id}${part ? `#${part}` : ""}`
  const subject = new URLSearchParams(search).get("subject")
  if (subject && units.some(({ strand }) => strand.split("/").at(-1) === subject)) return `/roadmap/${subject}`
  return undefined
}

export function readRoadmapProgress(stored: unknown): Set<string> {
  const result = new Set<string>()
  if (!Array.isArray(stored)) return result
  for (const value of stored) {
    if (typeof value !== "string") continue
    try {
      const key: unknown = JSON.parse(value)
      if (Array.isArray(key) && key.length === 2 && key.every((item) => typeof item === "string")) {
        // The same topic may have been saved with other spacing.
        result.add(JSON.stringify(key.map((item) => item.replace(/\s+/g, " ").trim())))
      }
    } catch {
      /* Ignore malformed keys without discarding other saved topics. */
    }
  }
  return result
}
