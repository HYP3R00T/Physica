import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test } from "vitest"

const top = join(import.meta.dirname, "../../..")
const files = (folder, kinds) =>
  readdirSync(join(top, folder), { recursive: true })
    .filter((name) => kinds.test(name) && !/node_modules|fonts\//.test(name))
    .map((name) => join(folder, name))

const tokens = readFileSync(join(top, "packages/theme/tokens.css"), "utf8")
const named = new Set([...tokens.matchAll(/(--[\w-]+):/g)].map(([, name]) => name))

/** The styles in a file, without comments: all of a stylesheet, or the style block and style attributes of a component. */
const stylesIn = (path) => {
  const text = readFileSync(join(top, path), "utf8").replace(/\/\*.*?\*\//gs, "")
  if (path.endsWith(".css")) return text
  return [...text.matchAll(/<style[^>]*>(.*?)<\/style>|\sstyle=("[^"]*"|\{.*?\}\s*[>/]?)/gs)]
    .map(([all]) => all)
    .join("\n")
}

const styled = [...files("packages/theme", /\.css$/), ...files("apps/site/src", /\.(css|astro|tsx)$/)].filter(
  (path) => !path.endsWith("tokens.css"),
)

// The design is governed from packages/theme/tokens.css. To change a colour or a size, change it there.
test.each(styled)("%s takes its colours, typefaces and text sizes from the tokens", (path) => {
  const styles = stylesIn(path)
  expect(styles.match(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/gi) ?? [], "a colour of its own").toEqual([])
  expect(styles.match(/font-size:\s*[^;]*\d(?:px|rem|pt|vw)/g) ?? [], "a text size of its own").toEqual([])
  if (!path.endsWith("math.css"))
    expect(
      styles.match(/font-family:[^;]+|font:(?![^;]*(?:inherit|var\(--(?:text|narrow|serif|code)\)))[^;]+/g) ?? [],
      "a typeface of its own",
    ).toEqual([])

  const own = new Set([...styles.matchAll(/(--[\w-]+):/g)].map(([, name]) => name))
  const unknown = [...styles.matchAll(/var\((--[\w-]+)/g)]
    .map(([, name]) => name)
    .filter((name) => !named.has(name) && !own.has(name))
  expect(unknown, "a token that doesn't exist").toEqual([])
})
