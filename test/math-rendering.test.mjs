import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { unified } from "@astrojs/markdown-remark"
import { describe, expect, test } from "vitest"
import { rehypePlugins, remarkPlugins } from "../src/markdown/index.ts"
import { macroNames } from "../src/markdown/math-macros.mjs"
import { wordsToHtml, wordsToText } from "../src/markdown/words.ts"

const processor = unified({ remarkPlugins, rehypePlugins })
const renderer = await processor.createRenderer({ syntaxHighlight: false })
const mdx = await processor.createMdxRenderer(
  { syntaxHighlight: false },
  { srcDir: new URL("../src/", import.meta.url), sourcemap: false },
)
const page = async (source) => (await renderer.render(source)).code
/** The letters that a reader sees. */
const seen = async (source) => (await page(source)).replace(/<[^>]*>/g, "").trim()
const display = (latex) => `$$\n${latex}\n$$`

test("equations become MathML that keeps bold vectors and the original LaTeX", async () => {
  const code = await page(String.raw`$\mathbf{F} = m\mathbf{a}$`)
  expect(code).toContain(String.raw`<math data-latex="\mathbf{F} = m\mathbf{a}">`)
  assert.match(code, /\u{1D405}/u)
})

describe("LaTeX that notes need", () => {
  test.each([
    String.raw`\left( \frac{\partial^2 u}{\partial x^2} \right)_{t}`,
    String.raw`\begin{cases} x & x > 0 \\ -x & \text{otherwise} \end{cases}`,
    String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`,
    String.raw`\sum_{n=0}^{\infty} \frac{x^n}{n!}`,
    String.raw`\oint_{\partial S} \vb{B} \cdot \dd{\vb{l}} = \mu_0 I`,
    String.raw`\xrightarrow[\text{below}]{\text{above}}`,
    String.raw`\underbrace{a + b}_{c}`,
    String.raw`\hat{H}\ket{\psi} = E\ket{\psi}`,
    String.raw`\ce{H2O}`,
    String.raw`\cancel{x}`,
    String.raw`\boxed{E = mc^2}`,
    String.raw`\begin{gather} a = b \\ c = d \end{gather}`,
    String.raw`\begin{multline} a + b \\ + c \end{multline}`,
  ])("%s", async (latex) => {
    const code = await page(display(latex))
    expect(code).toContain("<math")
    expect(code).not.toContain("temml-error")
  })

  test("the commands that Physica adds", async () => {
    expect(macroNames.length).toBeGreaterThan(20)
    expect(await seen(String.raw`$\dv{x}{t}$`)).toBe("dxdt")
    expect(await seen(String.raw`$\pdv{u}{x}$`)).toBe("∂u∂x")
    expect(await seen(String.raw`$\braket{a}{b}$`)).toMatch(/^⟨a[|∣]b⟩$/)
    expect(await seen(String.raw`$\grad \phi$`)).toBe("∇ϕ")
    expect(await seen(String.raw`$\vb{F}$`)).toBe("𝐅")
  })

  test("numbers and units, as siunitx writes them", async () => {
    expect(await page(String.raw`$\qty{5}{\angstrom}$`)).toContain('<mi mathvariant="normal">A</mi>')
    expect(await seen(String.raw`$\qty{9.81}{\metre\per\second\squared}$`)).toMatch(/^9\.81\s*m\s*s−2$/)
    expect(await seen(String.raw`$\num{6.02e23}$`)).toMatch(/^6\.02\s*×\s*1023$/)
    await expect(page(String.raw`$\qty{5}{\smoots}$`)).rejects.toThrow(/smoots/)
  })
})

describe("set as a good book sets it", () => {
  test("a bracket and a full stop stay with the equation they touch", async () => {
    const code = await page("Say ($x$), or $y$ here.")
    expect(code).toMatch(/Say <span class="equation-tied">\(<math.*?<\/math>\),<\/span> or <math/)
    expect(code).toMatch(/<\/math> here\./)
  })

  test("signs in limits and powers are tight, and in a line are not", async () => {
    expect(await page(display(String.raw`\sum_{n=0}^N a`))).toMatch(/<mo lspace="0.05em" rspace="0.05em">=</)
    expect(await page("$n=0$")).toContain("<mo>=</mo>")
  })

  test("a list of numbers is a list, and a long number stays one", async () => {
    expect(await page("$n=1,2,3$")).toMatch(/<mn>1<\/mn><mo separator="true">,<\/mo><mn>2<\/mn>/)
    expect(await page("$1,234,567$")).toContain("<mn>1,234,567</mn>")
  })

  test("a differential has one thin space before it, and none where a line starts", async () => {
    const spaces = async (latex) => (await page(`$${latex}$`)).match(/<mspace width="0.1667em">/g)?.length ?? 0
    expect(await spaces(String.raw`f\dd{x}`)).toBe(1)
    expect(await spaces(String.raw`f\,\dd{x}`)).toBe(1)
    expect(await spaces(String.raw`\dd{x}`)).toBe(0)
  })

  test("words beside a step are its reason", async () => {
    const code = await page(display(String.raw`\begin{align}a &= b && \text{by symmetry}\end{align}`))
    expect(code).toMatch(/<mtd class="tml-left equation-reason equation-beside"/)
    expect(code).toMatch(/<mtr class="equation-below">.*<mtext>by\ssymmetry<\/mtext>/)
  })

  test("a reason under its step on a phone does not take the number a second time", async () => {
    const code = await page(
      display(String.raw`\begin{align}a &= b && \text{by symmetry} \label{it} \\ &= c\end{align}`),
    )
    expect(code.match(/id="it"/g)).toHaveLength(1)
    expect(code.match(/tml-tag/g)).toHaveLength(2)
  })

  test("a power hangs on the bracket before it", async () => {
    expect(await page(String.raw`$(2\pi)^3$`)).toMatch(
      /<mi>π<\/mi><msup><mpadded[^>]*><mo[^>]*>\)<\/mo><\/mpadded><mn>3<\/mn><\/msup>/,
    )
  })
})

describe("references", () => {
  test("take the braces of LaTeX in Markdown and in MDX", async () => {
    const source = `See \\eqref{one} and \\ref{one}.\n\n${display("x = 1 \\label{one}")}`
    const code = await page(source)
    assert.match(code, /href="#one"[^>]*>\(1\)<\/a>/)
    assert.match(code, /href="#one"[^>]*>1<\/a>/)
    assert.match((await mdx.process(source, "/sample.mdx", {})).code, /href: "#one"/)
  })

  test("\\tag shows its own words and takes no number", async () => {
    const code = await page(`${display("x \\tag{energy}")}\n\n${display("y \\label{next}")}`)
    assert.match(code, />\(energy\)</)
    assert.match(code, /id="next"[^>]*data-equation-number="1"/)
  })
})

describe("numbers of other kinds", () => {
  test("subequations share a number and take letters", async () => {
    const rows =
      "\\begin{subequations}\\label{all}\n\\begin{align}\na &= b \\label{one} \\\\\nc &= d\n\\end{align}\n\\end{subequations}"
    const code = await page(`${display(rows)}\n\n${display("x \\label{after}")}\n\n\\eqref{all} \\eqref{one}`)
    assert.match(code, /id="one"[^>]*data-equation-number="1a"/)
    assert.match(code, /\(1b\)/)
    assert.match(code, /id="after"[^>]*data-equation-number="2"/)
    assert.match(code, /href="#all"[^>]*>\(1\)<\/a>/)
    assert.match(code, /id="all"/)
  })

  test("a tag may hold an equation", async () => {
    const code = await page(`${display("x \\tag{$\\ast$}\\label{star}")}\n\nSee \\eqref{star}.`)
    assert.match(code, /href="#star"[^>]*>\(<math data-latex="\\ast">/)
    await expect(page(display("x \\tag{\\ast}"))).rejects.toThrow(/\\tag takes plain text/)
  })
})

test("headings keep their equations for the list of contents", async () => {
  const { metadata } = await renderer.render("## Plain\n\n## The size of $c^2$ in \\$")
  expect(metadata.frontmatter.headingWords).toEqual(["Plain", "The size of $c^2$ in \\$"])
  expect((await renderer.render("## Plain")).metadata.frontmatter.headingWords).toBeUndefined()
})

describe("mistakes stop the build", () => {
  test.each([
    ["an unclosed brace", String.raw`$\frac{1$`, /Can't read this equation/],
    ["an unknown command", String.raw`$\notacommand$`, /there is no command \\notacommand/],
    ["an unknown environment", display("\\begin{nope}x\\end{nope}"), /there is no environment nope/],
    ["a fence that never closes", "$$\nx = 1\n\nThe rest of the note.", /no \$\$ on a line of its own/],
    ["a display equation in a sentence", "So $$x$$ is it.", /lines of its own/],
    ["$ inside \\text", "$x\\text{ with $y$ in}$", /write \\\(…\\\)/],
    ["two parts in subequations", display("\\begin{subequations}a\\end{subequations}"), /takes one align or gather/],
    ["money", "It costs $5 and then $6.", /For money/],
    ["a bar in a table", "| a |\n| - |\n| $|x|$ |", /A bar ends a cell/],
  ])("%s", async (_, source, message) => {
    await expect(page(source)).rejects.toThrow(message)
  })

  test("with the line of the mistake", async () => {
    const source = `One.\n\n${display("a = b \\\\\n\\notacommand")}`
    await expect(page(source)).rejects.toMatchObject({ line: 5 })
    await expect(mdx.process(source, "/note.mdx", {})).rejects.toMatchObject({ line: 5 })
  })
})

test("words given to a component hold equations, and stay safe", () => {
  expect(wordsToHtml("Is $x^2$ < 4?")).toMatch(/^Is <math data-latex="x\^2">.*<\/math> &#x3C; 4\?$/)
  expect(wordsToHtml("It costs $5 and then $6")).toBe("It costs $5 and then $6")
  expect(wordsToText("The $x$ axis")).toBe("The x axis")
  expect(() => wordsToHtml(String.raw`$\nope$`)).toThrow(/there is no command/)
})

test("a wide hat or tilde is one that the font draws", async () => {
  const code = await page(String.raw`$\widehat{AB}$, $\widetilde{XYZ}$ and $\hat{x}$`)
  expect(code).toContain('<mo stretchy="true">\u0302</mo>')
  expect(code).toContain('<mo stretchy="true">˜</mo>')
  expect(code).not.toMatch(/tml-(hat|tilde)/)
})

test("a root holds the box its sign is drawn in, and keeps its index", async () => {
  const code = await page(String.raw`$\sqrt{x}$ and $\sqrt[3]{\sqrt{y}}$`)
  expect(code).toMatch(/<msqrt><mrow class="root"><mrow class="root-line"><mspace height="0.68em"><\/mspace>/)
  expect(code).toMatch(/<mroot><mrow class="root">.*<\/mrow><mrow class="root-index"><mn>3<\/mn><\/mrow><\/mroot>/)
  expect(code.match(/class="root"/g)).toHaveLength(3)
})

test("the styles hide a root sign only where ours is drawn, and never what stands in it", () => {
  const styles = readFileSync(new URL("../src/styles/math.css", import.meta.url), "utf8").replace(/\/\*.*?\*\//gs, "")
  // A running site can send old markup with new styles. A root without our box must keep the browser's sign.
  const hidden = [...styles.matchAll(/([^{};]*)\{[^{}]*-webkit-text-fill-color: transparent;\s*([^{}]*)\{([^{}]*)\}/g)]
  expect(hidden.map(([, selector]) => selector.trim())).toEqual([":is(msqrt, mroot):has(> .root)"])
  expect(styles.match(/text-fill-color: transparent/g)).toHaveLength(1)
  const [[, , inside, rule]] = hidden
  expect(inside.trim()).toBe("> *")
  expect(rule).toContain("-webkit-text-fill-color: currentColor")
  expect(styles).toMatch(/@media screen and \(forced-colors: none\) \{\s*:is\(msqrt, mroot\)/)
  // Chrome draws a second root sign when this font is missing, so it is a part of the stylesheet.
  expect(styles.match(/physica-roots[\w-]*\.woff2[^"]*/g)).toEqual([
    "physica-roots.woff2?inline",
    "physica-roots-firefox.woff2?inline",
  ])
})
