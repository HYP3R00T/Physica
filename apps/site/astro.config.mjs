// @ts-check

import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import react from "@astrojs/react"
import { rehypePlugins, remarkPlugins } from "@physica/content/markdown"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import AutoImport from "astro-auto-import"
import icon from "astro-icon"

export default defineConfig({
  site: "https://physica.hyperoot.dev",
  trailingSlash: "never",
  prefetch: true,
  compressHTML: true,

  build: {
    format: "file",
  },

  markdown: {
    processor: unified({ remarkPlugins, rehypePlugins }),
    syntaxHighlight: false,
  },

  integrations: [
    {
      name: "search-on-interaction",
      hooks: {
        "astro:config:setup": ({ addClientDirective }) => {
          addClientDirective({ name: "search", entrypoint: "./src/directives/search.ts" })
        },
      },
    },
    icon({
      iconDir: "src/assets/icons",
      svgoOptions: {
        plugins: [
          {
            name: "convertColors",
            params: {
              currentColor: true,
            },
          },
        ],
      },
    }),
    AutoImport({
      imports: [
        "./src/components/common/Video.astro",
        "./src/components/common/Callout.astro",
        "./src/components/common/Definition.astro",
      ],
    }),
    mdx(),
    react(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
})
