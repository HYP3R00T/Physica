import { globSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import type { AstroIntegration } from "astro"
import { defineConfig } from "astro/config"
import { about } from "./src/figures/about.ts"
import { described } from "./src/figures/drawings/index.ts"
import { rehypePlugins, remarkNote, remarkPlugins } from "./src/markdown/index.ts"

const root = fileURLToPath(new URL(".", import.meta.url))

/**
 * The running site loads the code that writes the pages only once, but takes new styles at once. Without this the two stop
 * matching when that code changes. It works only from a .ts file: Node would give a .mjs one the old code again.
 */
const loadCodeAgain: AstroIntegration = {
  name: "load-code-again",
  hooks: {
    "astro:config:setup": ({ addWatchFile }) => {
      const code = [
        "src/markdown/*.{ts,mjs}",
        "src/components/note/*.ts",
        "src/figures/about.ts",
        "src/figures/drawings/*.ts",
      ]
      for (const file of globSync(code, { cwd: root })) addWatchFile(`${root}${file}`)
    },
  },
}

export default defineConfig({
  site: "https://physica.hyperoot.dev",
  trailingSlash: "never",
  prefetch: true,
  compressHTML: true,

  build: {
    format: "file",
  },

  // Where pages were before they moved or were split.
  redirects: {
    "/modules": "/notes",
    "/quantities-and-units": "/notes/units-of-measurement",
    "/notes/quantities-and-units": "/notes/units-of-measurement",
    "/dimensions-and-dimensional-analysis": "/notes/dimensions",
    "/notes/dimensions-and-dimensional-analysis": "/notes/dimensions",
    "/physical-quantities-and-measurement": "/roadmap/classical-mechanics/physical-quantities-and-measurement",
    "/notes/vector-equations-of-lines-and-planes": "/notes/vector-equations-of-lines",
    "/lessons/pendulum-period": "/roadmap/classical-mechanics/oscillations",
  },

  markdown: {
    processor: unified({
      remarkPlugins: [...remarkPlugins, [remarkNote, { figures: about, drawings: described }]],
      rehypePlugins,
    }),
    syntaxHighlight: false,
  },

  integrations: [mdx(), loadCodeAgain],
})
