// Gives displayed equations their frame, their numbers and the links that lead to them.
import { displayMathIn, hasClass, textOf } from "./hast.mjs"
import { splitWords, wordsToText } from "./words.ts"

const LABEL = /\\label\s*\{([^{}]*)\}/g
const TAG = /\\tag(\*?)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/
const REFERENCE = /\\(eqref|ref)\s*\{([^{}]*)\}/g
const VALID_LABEL = /^[A-Za-z][A-Za-z0-9:._-]*$/
/** Environments that number every row, or none with a star. */
const ROWS = /^(\s*)\\begin\{(align|alignat|flalign|gather)(\*?)\}([\s\S]*)\\end\{\2\3\}(\s*)$/
/** Environments that get one number. */
const WHOLE = /^\s*\\begin\{(equation|multline)(\*?)\}/

/** One number for the whole, and a letter for each row: (2a), (2b). */
const LETTERED = /^(\s*)\\begin\{subequations\}([\s\S]*)\\end\{subequations\}(\s*)$/

const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children })
const text = (value) => ({ type: "text", value })

/** A number is text, though a \tag may hold $\ast$. The equations are drawn with all the others. */
const inWords = (shown) =>
  splitWords(shown).map((part, at) =>
    at % 2 ? element("span", { className: ["math-inline"] }, [text(part)]) : text(part),
  )

const frame = (scope, { label, shown } = {}) =>
  element(
    "figure",
    {
      ...(shown && label ? { id: label } : {}),
      ...(shown && { dataEquationNumber: wordsToText(shown) }),
      className: ["equation"],
    },
    [
      element(
        "div",
        {
          className: ["equation-scroll"],
          tabIndex: 0,
          role: "group",
          ariaLabel: shown ? `Equation ${wordsToText(shown)}` : "Equation",
        },
        [scope],
      ),
      ...(shown
        ? [
            element("figcaption", { className: ["equation-number"] }, [
              element("a", { ...(label ? { href: `#${label}` } : {}), title: `Equation ${wordsToText(shown)}` }, [
                text("("),
                ...inWords(shown),
                text(")"),
              ]),
            ]),
          ]
        : []),
    ],
  )

export default function rehypeEquationReferences() {
  return (tree, file) => {
    const equations = new Map()
    let last = 0
    let next = () => String(++last)

    /** Takes the label and the tag out of an equation or a row, and gives it a number if it needs one. */
    const register = (source, numbered, at) => {
      const fail = (message) => file.fail(message, at)
      const labels = [...source.matchAll(LABEL)]
      if (labels.length > 1) fail("An equation row can have only one \\label")
      const label = labels[0]?.[1].trim()
      if (labels.length && !label) fail("Equation labels cannot be empty")
      if (label && !VALID_LABEL.test(label)) {
        fail(`Invalid equation label "${label}"; use letters, numbers, colon, dot, underscore, or hyphen`)
      }
      if (label && equations.has(label)) fail(`Duplicate equation label "${label}"`)
      const unnumbered = /\\(?:notag|nonumber)(?![a-zA-Z])/.test(source)
      if (unnumbered && label) fail("A row with \\notag or \\nonumber cannot have a label")
      const tag = source.match(TAG)?.[2].trim()
      if (
        tag !== undefined &&
        !/^[^\\{}$]+$/.test(
          splitWords(tag)
            .filter((_, i) => i % 2 === 0)
            .join("") || "-",
        )
      ) {
        fail("\\tag takes plain text, with $ around any equation in it, such as \\tag{2a} or \\tag{$\\ast$}")
      }

      const shown = tag ?? (label || (numbered && !unnumbered) ? next() : undefined)
      if (label) equations.set(label, shown)
      const rest = source
        .replace(LABEL, "")
        .replace(TAG, "")
        .replace(/\\(?:notag|nonumber)(?![a-zA-Z])/g, "")
      return { label, shown, source: rest }
    }

    const collect = (node) => {
      for (const [index, child] of (node.children ?? []).entries()) {
        const at = child.position
        if (hasClass(child, "math-inline")) {
          const source = textOf(child)
          if (source.search(LABEL) >= 0) file.fail("Equation labels can only be used in display math", at)
          if (/\\(?:eq)?ref(?![a-zA-Z])/.test(source)) {
            file.fail("Write \\eqref{name} directly in prose, without inline math delimiters", at)
          }
          continue
        }
        const math = displayMathIn(child)
        if (!math) {
          collect(child)
          continue
        }

        const latex = textOf(math)
        // Comments must not introduce labels or row breaks.
        let source = latex.replace(/(?<!\\)%[^\n]*/g, "")
        const [, lead, inside, tail] = source.match(LETTERED) ?? []
        let whole
        if (inside !== undefined) {
          const start = inside.indexOf("\\begin")
          if (
            start < 0 ||
            inside.match(/\\begin\{(?:equation|multline|align|alignat|flalign|gather)\*?\}/g)?.length !== 1
          ) {
            file.fail("\\begin{subequations} takes one align or gather, with a letter for each row", at)
          }
          whole = register(inside.slice(0, start), true, at)
          let letters = 0
          next = () => `${whole.shown}${String.fromCharCode(97 + letters++)}`
          source = `${lead}${whole.source}${inside.slice(start)}${tail}`
        }
        const [, before, name, star, body, after] = source.match(ROWS) ?? []
        // Only row breaks are added to and labels taken away, so that a mistake is still on the line it was written on.
        if (name) {
          const rows = splitRows(body)
          const [columns] = name === "alignat" ? (body.match(/^\s*\{[^{}]*\}/) ?? [""]) : [""]
          const shown = []
          const written = rows.map((row, i) => {
            const { between, rest } = takeIntertext(i === 0 ? row.source.slice(columns.length) : row.source)
            const record = rest.trim() ? register(rest, !star, at) : { source: rest }
            if (record.shown) shown.push(record)
            const end = record.source.trimEnd()
            const tag = record.shown ? `\\tag{${record.shown}}` : ""
            return `${between}${end}${tag}${record.source.slice(end.length)}${row.separator}`
          })
          const kind = name === "flalign" ? "align" : name
          math.children = [text(`${before}\\begin{${kind}*}${columns}${written.join("")}\\end{${kind}*}${after}`)]
          const figure = frame(child)
          if (whole?.label) figure.properties.id = whole.label
          if (shown.length) figure.properties.className.push("equation-aligned")
          math.data = { latex, rows: shown }
          node.children[index] = { ...figure, position: at }
        } else {
          const [, one, starred] = source.match(WHOLE) ?? []
          const record = register(source, one && !starred, at)
          const unstarred = new RegExp(`\\\\(begin|end)\\{${one}\\}`, "g")
          // The number stands beside the equation, so the renderer's own counter is off.
          math.children = [text(one ? record.source.replace(unstarred, `\\$1{${one}*}`) : record.source)]
          math.data = { latex }
          node.children[index] = { ...frame(child, record), position: at }
        }
        math.position = at
        next = () => String(++last)
      }
    }

    const numberOf = (label, at) =>
      equations.get(label.trim()) ?? file.fail(`Unknown equation label "${label.trim()}"`, at)

    const link = (node) => {
      for (const [index, child] of (node.children ?? []).entries()) {
        const math = displayMathIn(child)
        if (math) {
          const named = textOf(math).replace(REFERENCE, (_, command, label) => {
            const number = numberOf(label, child.position)
            return `\\text{${command === "eqref" ? `(${number})` : number}}`
          })
          math.children = [text(named)]
        } else if (hasClass(child, "equation-reference")) {
          const label = textOf(child)
          const number = numberOf(label, child.position)
          node.children[index] = element(
            "a",
            { href: `#${label}`, className: ["equation-reference"], title: `Go to equation ${wordsToText(number)}` },
            child.properties.dataCommand === "ref" ? inWords(number) : [text("("), ...inWords(number), text(")")],
          )
        } else link(child)
      }
    }

    collect(tree)
    link(tree)
  }
}

/** \intertext{…} at the start of a row becomes a row of its own. */
const takeIntertext = (source) => {
  const [start] = source.match(/^\s*\\(?:short)?intertext\s*\{/) ?? []
  if (!start) return { between: "", rest: source }
  let depth = 1
  let at = start.length
  for (; at < source.length && depth > 0; at += 1) {
    if (source[at] === "\\") at += 1
    else if (source[at] === "{") depth += 1
    else if (source[at] === "}") depth -= 1
  }
  const words = `\\class{intertext}{\\text{${source.slice(start.length, at - 1)}}}\\\\`
  return { between: start.replace(/\\[\s\S]*/, "") + words, rest: source.slice(at) }
}

// Split only the outer rows, preserving nested matrices, split blocks and spacing.
const splitRows = (source) => {
  const rows = []
  const tokens = /\\(?:begin|end)\{[^{}]+\}|\\\\\*?(?:[^\S\n]*\[[^\]]*\])?|\\[{}]|[{}]/g
  let environments = 0
  let braces = 0
  let cursor = 0
  for (const token of source.matchAll(tokens)) {
    if (token[0].startsWith("\\begin")) environments += 1
    else if (token[0].startsWith("\\end")) environments -= 1
    else if (token[0] === "{") braces += 1
    else if (token[0] === "}") braces -= 1
    else if (token[0].startsWith("\\\\") && environments === 0 && braces === 0) {
      rows.push({ source: source.slice(cursor, token.index), separator: token[0] })
      cursor = token.index + token[0].length
    }
  }
  if (source.slice(cursor)) rows.push({ source: source.slice(cursor), separator: "" })
  return rows
}
