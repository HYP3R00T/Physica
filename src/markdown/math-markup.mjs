// Small repairs to the MathML that Temml writes, where browsers would set it less well than LaTeX does.
import { classesOf, hasClass, textOf } from "./hast.mjs"

const element = (tagName, children, properties = {}) => ({ type: "element", tagName, properties, children })
const isTag = (node, ...names) => node?.type === "element" && names.includes(node.tagName)
const isEmpty = (node) => isTag(node, "mrow") && node.children.length === 0
const THIN = "0.1667em"
const EVEN = "0.5em"
/** What a base stands in for when it only says how high its scripts go. */
const within = (node) => (isTag(node, "mpadded") && node.properties.height === EVEN ? node.children[0] : node)
/** One letter, number or closing bracket, with or without an accent. */
const isSimple = (node) =>
  isTag(node, "mi", "mn") ||
  // Temml puts a word such as cm in one of these.
  (isTag(node, "mpadded") && node.properties.lspace === "0" && isSimple(node.children[0])) ||
  (isTag(node, "mover") && isSimple(node.children[0]) && Array.from(textOf(node.children[0])).length === 1) ||
  (isTag(node, "mo") && node.properties.stretchy === "false" && /^[)\]}⟩|∇]$/.test(textOf(node))) ||
  (isTag(node, "mrow") && node.children.length === 2 && isTag(node.children[1], "mspace") && isSimple(node.children[0]))

const colourOf = (node) => classesOf(node).find((name) => name.startsWith("in-"))

/** A coloured -4x after another term keeps the space around its sign, which Temml takes for that of a negative number. */
const spaceColoured = (children) => {
  for (const [index, child] of children.entries()) {
    if (index === 0 || !colourOf(child) || isTag(children[index - 1], "mo")) continue
    const sign = isTag(child, "mo") ? child : child.children[0]
    if (!isTag(sign, "mo") || sign.properties.form !== "prefix" || !/^[+\u2212±∓]$/.test(textOf(sign))) continue
    for (const name of ["lspace", "rspace"]) delete sign.properties[name]
    sign.properties.form = "infix"
  }
}

/** The base and the scripts of an msub, msup or msubsup. */
const scriptsOf = (node) => {
  if (!isTag(node, "msub", "msup", "msubsup")) return undefined
  const [base, first, second] = node.children
  if (node.tagName === "msubsup") return { base, sub: first, sup: second }
  return node.tagName === "msub" ? { base, sub: first } : { base, sup: first }
}

/** T^\mu{}_\nu: the later index hangs on nothing, so its height is a guess. Here every index belongs to T. */
const joinStaggered = (children) => {
  const joined = []
  for (const child of children) {
    const own = scriptsOf(child)
    const before = joined.at(-1)
    const first = scriptsOf(before)
    if (own && isEmpty(own.base) && (isTag(before, "mmultiscripts") || (first && !isEmpty(first.base)))) {
      const pair = ({ sub, sup }) => [sub ?? element("mrow", []), sup ?? element("mrow", [])]
      if (first) joined[joined.length - 1] = element("mmultiscripts", [first.base, ...pair(first)])
      joined.at(-1).children.push(...pair(own))
    } else joined.push(child)
  }
  return joined
}

/** (2\pi)^3: LaTeX hangs the power on the bracket. Browsers hang it on all of the brackets and raise it above them. */
const hangOnBracket = (node) => {
  const [base, ...rest] = node.children
  if (!isTag(node, "msub", "msup", "msubsup") || !isTag(base, "mrow") || base.children.length < 2) return
  const bracket = base.children.at(-1)
  if (!isTag(bracket, "mo") || bracket.properties.fence !== "true" || !isSimple(bracket)) return
  // In \blue{(a+b)^2} all of it has the colour. In \blue{(a+b)}^2 the brackets keep theirs and the power doesn't take it.
  const [whole, inner] = [colourOf(node), colourOf(base)]
  const own = classesOf(node).filter((name) => name !== whole)
  const scripted = element(node.tagName, [bracket, ...rest], {
    ...node.properties,
    className: own.length ? own : undefined,
  })
  const before = base.children.slice(0, -1)
  if (inner) bracket.properties.className = [...classesOf(bracket), inner]
  Object.assign(
    node,
    element(
      "mrow",
      [...(inner ? [element("mrow", before, { className: [inner] })] : before), scripted],
      whole ? { className: [whole] } : undefined,
    ),
  )
  return scripted
}

/** The reason of a step a second time, in a row of its own under it. The stylesheet shows one of the two. */
const reasonBelow = (table) => {
  const column = Math.max(
    ...table.children.flatMap((row) => row.children.map((cell, at) => (hasClass(cell, "equation-reason") ? at : 0))),
  )
  if (column < 3) return
  table.children = table.children.flatMap((row) => {
    const reason = row.children[column]
    // The words come with an empty cell before them, which would keep its space.
    for (const cell of row.children.slice(column - 1, column + 1)) {
      cell.properties.className = [...classesOf(cell), "equation-beside"]
    }
    if (!hasClass(reason, "equation-reason")) return [row]
    const cells = row.children.map((cell, at) => {
      const className = classesOf(cell).filter((name) => /^tml-(left|right)$|^equation-beside$/.test(name))
      const properties = { className, style: cell.properties.style }
      return element("mtd", at === column - 2 ? structuredClone(reason.children) : [], properties)
    })
    // As far in as the sign that the step begins with.
    cells[column - 2].properties = { className: ["tml-left", "equation-reason"], style: "padding-left:0.32em;" }
    return [row, element("mtr", cells, { className: ["equation-below"] })]
  })
}

/**
 * The stylesheet draws the root sign, as one shape with the line over the letters. The box it draws in holds the letters
 * and something as tall as a capital, so that the roots of x and of 2 are of one height.
 */
const drawRoot = (node) => {
  const [first, index] = node.children
  const under = isTag(node, "mroot") ? [first] : node.children
  const strut = element("mspace", [], { height: "0.68em" })
  const line = element("mrow", [strut, ...under], { className: ["root-line"] })
  node.children = [element("mrow", [line], { className: ["root"] })]
  if (isTag(node, "mroot")) node.children.push(element("mrow", [index], { className: ["root-index"] }))
}

/** The thin space that Temml puts before a differential. */
const isThin = (node) => isTag(node, "mspace") && node.properties.width === THIN
/** Signs between two things: relations, arrows and the likes of + and ×. */
const JOINS = /^[=≠≡<>≤≥≪≫~∼≃≅≈∝∈∉⊂⊆→←↔⇒↦+\u2212±∓×⋅·∘⊗⊕/]$/
/** Where each kind of element holds what is set small. */
const SMALL = { msub: [1], msup: [1], msubsup: [1, 2], munder: [1], mover: [1], munderover: [1, 2] }

export function repairMath(math) {
  const visit = (node, parent, small = false) => {
    if (node.type !== "element") return
    for (const [index, child] of node.children.entries()) {
      visit(child, node, small || SMALL[node.tagName]?.includes(index))
    }
    node.children = joinStaggered(node.children)

    // LaTeX sets the sum over n=0 and the power n-1 tight. Browsers keep the full space around the sign.
    if (small && isTag(node, "mo") && JOINS.test(textOf(node))) {
      node.properties.lspace ??= "0.05em"
      node.properties.rspace ??= "0.05em"
    }

    // Temml reads the list 1,2,3 as one number. Only groups of three digits are.
    if (isTag(node, "mn") && /^\d+(,\d+)+$/.test(textOf(node)) && !/^\d{1,3}(,\d{3})+$/.test(textOf(node))) {
      const parts = textOf(node).split(",")
      const text = (value) => [{ type: "text", value }]
      const list = parts.flatMap((part, index) => [
        ...(index > 0 ? [element("mo", text(","), { separator: "true" })] : []),
        element("mn", text(part)),
      ])
      Object.assign(node, element("mrow", list))
    }

    // An author who wrote \, before a differential gets one space, not two.
    node.children = node.children.filter((child, index) => !(isThin(child) && isThin(node.children[index - 1])))

    // Browsers move a script away from a tall or a deep letter. LaTeX does not, so that d^2 and x^2, or g_\mu and T_\mu,
    // stand at one height. A base that says it is low and flat gives the same.
    const hung = hangOnBracket(node) ?? node
    const scripts = scriptsOf(hung)
    if (scripts && isSimple(scripts.base)) {
      hung.children[0] = element("mpadded", [scripts.base], { height: EVEN, depth: "0" })
    }

    // In \nabla^2 + V and \nabla \cdot E the second sign joins two things, though Temml takes it for the sign of one.
    for (const [index, child] of node.children.entries()) {
      const before = node.children[index - 1]
      const base = within(scriptsOf(before)?.base ?? before)
      if (isTag(child, "mo") && child.properties.form === "prefix" && /^[+\u2212±∓⋅×∧⊗]$/.test(textOf(child))) {
        if (isTag(base, "mo") && /^[∇∂)\]}|⟩]$/.test(textOf(base))) child.properties.form = "infix"
      }
    }

    // Firefox puts a space of its own after the name of a function, so the stylesheet takes this one away there.
    for (const [index, child] of node.children.entries()) {
      const [name, applied] = node.children.slice(Math.max(0, index - 2), index)
      if (isThin(child) && isTag(name, "mi") && isTag(applied, "mo") && textOf(applied) === "\u2061") {
        child.properties.className = ["function-space"]
      }
    }

    // An integral leans over what is integrated, so it needs less space behind it.
    if (scripts?.sub && isTag(scripts.base, "mo") && /^[∫∬∭∮∯∰]$/.test(textOf(scripts.base))) {
      scripts.base.properties.rspace ??= "0.05em"
      const { sub } = scripts
      node.children[1] = element("mrow", [sub], { className: ["integral-foot"] })
      if (!scripts.sup) node.properties.className = ["integral-low"]
    }

    // In physics these point a spin up or down, and are letters rather than signs between two things.
    if (isTag(node, "mo") && /^[↑↓]$/.test(textOf(node))) Object.assign(node.properties, { lspace: "0", rspace: "0" })

    // A differential keeps its distance from what comes before it. At the start of a fraction or a sentence's equation
    // nothing does, and a sign such as the dot of a product has its own space.
    if (isTag(node, "mrow") && isTag(parent, "mfrac", "math") && isThin(node.children[0])) node.children.shift()
    // Nor does a function such as cos need space behind it when nothing follows.
    if (isTag(node, "mrow") && isTag(parent, "math") && isThin(node.children.at(-1))) node.children.pop()
    node.children = node.children.filter((child, index) => {
      const before = node.children[index - 1]
      return !(isThin(child) && isTag(before, "mo") && /^[=+\u2212×⋅·∧]$/.test(textOf(before)))
    })

    // A cell of words beside a step says why it holds.
    if (isTag(node, "mtr") && parent?.properties.className?.includes("tml-jot")) {
      for (const cell of node.children.slice(1)) {
        const first = isTag(cell.children[0], "mrow") ? cell.children[0].children[0] : cell.children[0]
        if (isTag(first, "mtext") && !hasClass(cell, "tml-tag") && /\p{L}{2}/u.test(textOf(first))) {
          cell.properties.className = [...classesOf(cell), "equation-reason"]
        }
      }
    }

    // Temml widens a small hat or tilde until its line is out of shape. The font has wide ones, under
    // the characters that browsers stretch.
    if (isTag(node, "mover") && isTag(node.children[1], "mo") && node.children[1].properties.stretchy === "true") {
      const wide = { ˆ: "\u0302", "^": "\u0302", "˜": "˜", "~": "˜" }[textOf(node.children[1])]
      if (wide) node.children[1] = element("mo", [{ type: "text", value: wide }], { stretchy: "true" })
    }

    if (hasClass(node, "tml-jot")) reasonBelow(node)
    if (isTag(node, "msqrt", "mroot")) drawRoot(node)
    spaceColoured(node.children)

    // The stylesheet draws Feynman's slash over the letter, and needs a box around it to draw in.
    if (hasClass(node, "slashed") && node.tagName !== "mrow") {
      const letter = { ...node, properties: { ...node.properties, className: undefined } }
      Object.assign(node, element("mrow", [letter], { className: ["slashed"] }))
    }

    // Firefox draws words in an index at full size when nothing is around them, and a prime too.
    for (const index of SMALL[node.tagName] ?? []) {
      if (isTag(node.children[index], "mtext")) node.children[index] = element("mrow", [node.children[index]])
    }
    for (const [index, child] of node.children.entries()) {
      if (index > 0 && isTag(node, "msup", "msubsup") && hasClass(child, "tml-prime")) {
        node.children[index] = element("mrow", [child, element("mspace", [])])
      }
    }

    // Words between two rows start at the left edge and take the whole line.
    if (
      isTag(node, "mtr") &&
      node.children.some((cell) => cell.children?.some((child) => hasClass(child, "intertext")))
    ) {
      const cell = node.children.find((one) => one.children.some((child) => hasClass(child, "intertext")))
      node.properties.className = [...classesOf(node), "equation-words"]
      cell.properties = { columnSpan: node.children.length }
      node.children = [cell]
    }

    // The one colour a note may use is the red of the page.
    if (typeof node.properties.style === "string") {
      node.properties.style = node.properties.style.replace(/#ff0000|\bred\b/gi, "var(--red)")
    }
  }
  visit(math)
  return math
}
