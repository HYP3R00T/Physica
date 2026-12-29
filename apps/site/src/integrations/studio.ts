// Packs every finished lesson for the studio, which shows them with no network. For each lesson it writes one file with
// the page, the plain text and the names of the files it needs, and a version that changes only when one of those does.
import { createHash } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import type { AstroIntegration } from "astro"

// Compressed bytes. A lesson that goes over stops the build, so pages stay quick to open.
const LIMITS = { page: 30_000, script: 30_000 }

type Listed = { slug: string; version?: string }

const limit = (name: string, text: string, most: number) => {
  const size = gzipSync(text).length
  if (size > most) throw new Error(`${name} is ${size} bytes compressed. The most it may be is ${most}`)
}

export default function studio(): AstroIntegration {
  return {
    name: "studio",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const read = (path: string) => readFile(new URL(path, dir), "utf8")
        const contents = new Map<string, string>()

        /** The styles, scripts and fonts a page uses, found by following the names inside each file. */
        const needed = async (page: string) => {
          const found = new Set<string>()
          const follow = async (text: string, from: string) => {
            const names = text.matchAll(/["'`(]([^"'`()\s]*[\w-]\.(?:js|css|woff2))["'`)]/g)
            for (const [, name] of names) {
              // Vite lists the files a script loads later by their place on the site, with no slash in front.
              const place = name.startsWith("_astro/") ? `/${name}` : name
              const path = decodeURI(new URL(place, new URL(from, "file:///")).pathname).slice(1)
              if (found.has(path)) continue
              found.add(path)
              if (path.endsWith(".woff2")) continue
              if (!contents.has(path)) contents.set(path, await read(path))
              await follow(contents.get(path) ?? "", path)
            }
          }
          await follow(page, "lessons/page.html")
          return [...found].sort()
        }

        const list: { lessons: Listed[] } = JSON.parse(await read("studio/lessons.json"))
        for (const lesson of list.lessons) {
          const page = await read(`lessons/${lesson.slug}.html`)
          const html = page.slice(page.indexOf("<main"), page.lastIndexOf("</main>") + "</main>".length)
          // The website's own header and footer stay behind, and so do the files only they use.
          const head = page.slice(0, page.indexOf("</head>"))
          const packed = { html, text: await read(`lessons/${lesson.slug}.md`), files: await needed(head + html) }
          lesson.version = createHash("sha256")
            .update(JSON.stringify([lesson, packed]))
            .digest("hex")
            .slice(0, 12)
          await writeFile(
            fileURLToPath(new URL(`studio/${lesson.slug}.json`, dir)),
            JSON.stringify({ ...lesson, ...packed }),
          )
        }
        for (const [path, text] of contents) if (path.endsWith(".js")) limit(path, text, LIMITS.script)
        await writeFile(fileURLToPath(new URL("studio/lessons.json", dir)), JSON.stringify(list))
      },
    },
  }
}
