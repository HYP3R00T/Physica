// @ts-check

import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import react from "@astrojs/react"
import { rehypePlugins, remarkLesson, remarkPlugins } from "@physica/content/markdown"
import { about } from "@physica/figures/about"
import { defineConfig } from "astro/config"
import AutoImport from "astro-auto-import"
import studio from "./src/integrations/studio.ts"

export default defineConfig({
  site: "https://physica.hyperoot.dev",
  trailingSlash: "never",
  prefetch: true,
  compressHTML: true,

  build: {
    format: "file",
  },

  markdown: {
    processor: unified({ remarkPlugins: [...remarkPlugins, [remarkLesson, { figures: about }]], rehypePlugins }),
    syntaxHighlight: false,
  },

  integrations: [
    AutoImport({
      imports: [
        "./src/components/common/Video.astro",
        "./src/components/common/Callout.astro",
        "./src/components/common/Definition.astro",
      ],
    }),
    mdx(),
    react(),
    studio(),
  ],
})
