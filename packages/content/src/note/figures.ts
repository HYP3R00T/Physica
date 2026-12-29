/** What the content needs to know about a figure. `@physica/figures/about` holds the real ones. */
export type About = {
  title: string
  views: Record<string, { title: string; note: string; description: string }>
  controls: Record<
    string,
    {
      label: string
      min: number
      max: number
      unit: string
      options?: { label: string; value: number }[]
      press?: true
    }
  >
  readouts: Record<string, string>
  parts: Record<string, string>
  tasks?: Record<string, string>
}
