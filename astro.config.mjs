// @ts-check

import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import { defineConfig } from "astro/config"
import AutoImport from "astro-auto-import"
import { about } from "./src/figures/about.ts"
import { described } from "./src/figures/drawings/index.ts"
import { rehypePlugins, remarkNote, remarkPlugins } from "./src/markdown/index.ts"

export default defineConfig({
  site: "https://physica.hyperoot.dev",
  trailingSlash: "never",
  prefetch: true,
  compressHTML: true,

  build: {
    format: "file",
  },

  // Where pages were before every note had its own place under /notes.
  redirects: {
    "/modules": "/notes",
    "/quantities-and-units": "/notes/units-of-measurement",
    "/notes/quantities-and-units": "/notes/units-of-measurement",
    "/dimensions-and-dimensional-analysis": "/notes/dimensions",
    "/notes/dimensions-and-dimensional-analysis": "/notes/dimensions",
    "/physical-quantities-and-measurement": "/roadmap/classical-mechanics/physical-quantities-and-measurement",
    "/lessons/pendulum-period": "/roadmap/classical-mechanics/oscillations",
  },

  markdown: {
    processor: unified({
      remarkPlugins: [...remarkPlugins, [remarkNote, { figures: about, drawings: described }]],
      rehypePlugins,
    }),
    syntaxHighlight: false,
  },

  integrations: [
    AutoImport({
      imports: [
        "./src/components/note/Video.astro",
        "./src/components/note/Callout.astro",
        "./src/components/note/Definition.astro",
      ],
    }),
    mdx(),
  ],
})
