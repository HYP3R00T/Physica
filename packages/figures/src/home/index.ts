// Starts the figures on the home page. Each one's code is fetched when the reader comes near it.
import type { Plate, Say } from "./plate.ts"
import { run } from "./plate.ts"

const load: Record<string, () => Promise<(say: Say) => Plate>> = {
  mountain: async () => (await import("./mountain.ts")).mountain,
  prism: async () => (await import("./prism.ts")).prism,
  swing: async () => (await import("./swing.ts")).swing,
}

export function startPlates(root: HTMLElement) {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        near.unobserve(target)
        open(target as HTMLElement)
      }
    },
    { rootMargin: "500px" },
  )
  const open = async (element: HTMLElement) => {
    const canvas = element.querySelector("canvas")
    const words = element.querySelector("[data-says]")
    const make = await load[element.dataset.plate ?? ""]?.()
    if (!canvas || !make) return
    run(
      canvas,
      make((text) => {
        if (words && words.textContent !== text) words.textContent = text
      }),
    )
  }
  for (const element of root.querySelectorAll<HTMLElement>("[data-plate]")) near.observe(element)
}
