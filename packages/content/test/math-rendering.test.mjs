import assert from "node:assert/strict"
import { unified } from "@astrojs/markdown-remark"
import { test } from "vitest"
import { rehypePlugins, remarkPlugins } from "../src/markdown/index.ts"

const renderer = await unified({ remarkPlugins, rehypePlugins }).createRenderer({ syntaxHighlight: false })

test("equations become MathML that keeps bold vectors and the original LaTeX", async () => {
  const { code } = await renderer.render(String.raw`$\mathbf{F} = m\mathbf{a}$`)
  assert.match(code, /<math>/)
  assert.match(code, /\u{1D405}/u)
  assert.match(code, /<annotation encoding="application\/x-tex">\\mathbf\{F\} = m\\mathbf\{a\}<\/annotation>/)
})

test("a broken equation stops the build", async () => {
  await assert.rejects(renderer.render(String.raw`$\frac{1$`), /Can't read this equation/)
  await assert.rejects(renderer.render(String.raw`$\notacommand$`), /Can't read this equation/)
})
