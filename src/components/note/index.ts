import type { AstroComponentFactory } from "astro/runtime/server/index.js"
import { list } from "./list"

const files = import.meta.glob<AstroComponentFactory>("./*.astro", { eager: true, import: "default" })

/** Everything a note or an article can use without importing it: each component in `list.ts`, with the file of that name. */
export const components = Object.fromEntries(
  Object.keys(list).map((name) => {
    const file = files[`./${name}.astro`]
    if (!file) throw new Error(`list.ts names <${name}>, but src/components/note has no ${name}.astro`)
    return [name, file]
  }),
)
