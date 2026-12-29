// Reads the mathematics in a note the way its author meant it. It adds LaTeX's \eqref{name} and \ref{name} to Markdown,
// and stops at what remark-math would otherwise read wrongly without a word: money, text lost beside a fence, and a
// fence that never closes.

const BACKSLASH = 92
const CLOSES = { 123: 125, 40: 41 }
const NAMES = ["eqref", "ref"]

/** \eqref{name}. MDX would take the braces for code, so this has to be read before MDX sees them. */
const reference = {
  name: "equationReference",
  tokenize(effects, ok, nok) {
    let word = ""
    let close
    const start = (code) => {
      effects.enter("equationReference")
      effects.consume(code)
      return name
    }
    const name = (code) => {
      if (code >= 97 && code <= 122 && word.length < 5) {
        word += String.fromCharCode(code)
        effects.consume(code)
        return name
      }
      close = CLOSES[code]
      if (!close || !NAMES.includes(word)) return nok(code)
      effects.consume(code)
      return label
    }
    const label = (code) => {
      // Below zero are line endings and tabs, and null is the end.
      if (code === null || code < 0) return nok(code)
      effects.consume(code)
      if (code !== close) return label
      effects.exit("equationReference")
      return ok
    }
    return start
  },
}

const fromMarkdown = {
  enter: {
    equationReference(token) {
      const [, command, label] = this.sliceSerialize(token).match(/^\\(\w+)[{(](.*)[})]$/)
      const data = {
        hName: "span",
        hProperties: { className: ["equation-reference"], dataCommand: command },
        hChildren: [{ type: "text", value: label.trim() }],
      }
      this.enter({ type: "equationReference", command, label: label.trim(), data }, token)
    },
  },
  exit: {
    equationReference(token) {
      this.exit(token)
    },
  },
}

const toMarkdown = {
  handlers: { equationReference: ({ command, label }) => `\\${command}{${label}}` },
}

export default function remarkEquations() {
  const data = this.data()
  const add = (field, value) => {
    data[field] ??= []
    data[field].push(value)
  }
  add("micromarkExtensions", { text: { [BACKSLASH]: reference } })
  add("fromMarkdownExtensions", fromMarkdown)
  add("toMarkdownExtensions", toMarkdown)

  return (tree, file) => {
    const source = String(file.value ?? "")
    const written = (node) => {
      const { start, end } = node.position ?? {}
      return start?.offset === undefined || end?.offset === undefined
        ? undefined
        : source.slice(start.offset, end.offset)
    }

    const display = (node) => {
      const text = written(node)
      // Two dollar signs with nothing but space after them have to end it.
      if (text !== undefined && !/\n[\s>]*\${2,}\s*$/.test(text)) {
        file.fail("This $$ has no $$ on a line of its own to close it", node.position)
      }
      if (node.value.includes("$$")) {
        file.fail("The $$ that closes an equation needs a line of its own", node.position)
      }
      let line = (node.position?.start.line ?? 0) + 1
      if (node.meta) {
        node.value = `${node.meta}\n${node.value}`
        node.meta = null
        line -= 1
      }
      const [code] = node.data.hChildren
      code.children = [{ type: "text", value: node.value }]
      code.properties.dataLine = line
    }

    const inline = (node, parent) => {
      const text = written(node)
      if (text === undefined) return
      if (text.startsWith("$$")) {
        const alone = parent.type === "paragraph" && parent.children.length === 1
        if (!alone) file.fail("An equation in $$ needs lines of its own. Inside a sentence, use $", node.position)
        node.data.hProperties.className = ["language-math", "math-display"]
        node.data.hProperties.dataLine = node.position.start.line
        // The equation stands alone, so nothing is left of the paragraph around it.
        parent.data = { ...parent.data, hName: "div" }
        return
      }
      // The first $ inside \text ends the equation, and leaves its brace open.
      if (/\\(?:text|mbox|textrm|intertext)\s*\{[^{}]*\$$/.test(text)) {
        file.fail(`"${text}" ends inside \\text. For an equation in there, write \\(…\\) and not $…$`, node.position)
      }
      const after = source[node.position.end.offset] ?? ""
      const lopsided = /\s\$$/.test(text) && !/^\$\s/.test(text)
      if (lopsided || /\d/.test(after)) {
        file.fail(`"${text}" reads as an equation. For money, write \\$`, node.position)
      }
    }

    /** A bar ends a cell even inside dollar signs, which leaves half an equation in each. */
    const cell = (node) => {
      const text = written(node) ?? ""
      if (node.children.some((child) => child.type === "text" && /(?<!\\)\$/.test(written(child) ?? ""))) {
        file.fail(
          `A bar ends a cell of a table, so "${text}" is not an equation. Write \\lvert x\\rvert, or \\mid`,
          node.position,
        )
      }
    }

    const walk = (node) => {
      if (node.type === "tableCell") cell(node)
      for (const child of node.children ?? []) {
        if (child.type === "math") display(child)
        else if (child.type === "inlineMath") inline(child, node)
        else walk(child)
      }
    }
    walk(tree)
  }
}
