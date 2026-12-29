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

export function repairMath(math) {
  const visit = (node, parent) => {
    if (node.type !== "element") return
    for (const child of node.children) visit(child, node)
    node.children = joinStaggered(node.children)

    // Browsers move a script away from a tall or a deep letter. LaTeX does not, so that d^2 and x^2, or g_\mu and T_\mu,
    // stand at one height. A base that says it is low and flat gives the same.
    const scripts = scriptsOf(node)
    if (scripts && isSimple(scripts.base)) {
      node.children[0] = element("mpadded", [scripts.base], { height: EVEN, depth: "0" })
    }

    // In \nabla^2 + V and \nabla \cdot E the second sign joins two things, though Temml takes it for the sign of one.
    for (const [index, child] of node.children.entries()) {
      const before = node.children[index - 1]
      const base = within(scriptsOf(before)?.base ?? before)
      if (isTag(child, "mo") && child.properties.form === "prefix" && /^[+\u2212±∓⋅×∧⊗]$/.test(textOf(child))) {
        if (isTag(base, "mo") && /^[∇∂)\]}|⟩]$/.test(textOf(base))) child.properties.form = "infix"
      }
    }

    // In physics these point a spin up or down, and are letters rather than signs between two things.
    if (isTag(node, "mo") && /^[↑↓]$/.test(textOf(node))) Object.assign(node.properties, { lspace: "0", rspace: "0" })

    // A differential keeps its distance from what comes before it, and in a fraction nothing does.
    if (isTag(parent, "mfrac") && isTag(node, "mrow") && isTag(node.children[0], "mspace")) {
      if (node.children[0].properties.width === THIN) node.children.shift()
    }

    // The stylesheet draws Feynman's slash over the letter, and needs a box around it to draw in.
    if (hasClass(node, "slashed") && node.tagName !== "mrow") {
      const letter = { ...node, properties: { ...node.properties, className: undefined } }
      Object.assign(node, element("mrow", [letter], { className: ["slashed"] }))
    }

    // Firefox draws a prime at full size when nothing is around it.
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
