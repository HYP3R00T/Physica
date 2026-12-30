// The commands every equation in Physica can use beside those of LaTeX and amsmath. The names are those of the LaTeX
// packages physics, derivative, braket, slashed, tensor and siunitx, so that what an author knows works here, and so
// that anyone who reads the LaTeX knows what it means. How a vector or a derivative looks is decided here, once.
import { unitMacros } from "./math-units.mjs"
import { colourMacros } from "./term-colours.mjs"

const D = "\\mathrm{d}"
/** What is taller than a line, so that brackets around it have to grow. An accent alone is not. */
const TALL =
  /\\(?:[cdt]?frac|[dpof]dv|derivative|sqrt|sum|prod|bigcup|bigcap|i{0,3}nt|oi{0,2}nt|begin|under(?:brace|set)|over(?:brace|set)|[dt]?binom|substack|left|[bB]igg?)(?![a-zA-Z])/

const mistake = (message) => {
  throw new Error(message)
}

/** Brackets that grow only around something tall, or never when the command has a star. */
const around = (open, body, close, star = false) =>
  TALL.test(body) && !star ? `{\\left${open} ${body}\\right${close}}` : `{${open} ${body}${close}}`

/** The parts between commas that no braces hold. */
const listed = (text) => {
  const parts = [""]
  let depth = 0
  for (const letter of text) {
    if (letter === "{") depth += 1
    if (letter === "}") depth -= 1
    if (letter === "," && depth === 0) parts.push("")
    else parts[parts.length - 1] += letter
  }
  return parts.map((part) => part.trim())
}

/**
 * \dv{x}, \dv{f}{x}, \dv[2]{f}{x}; for partial ones also \pdv{f}{x}{y}, \pdv{f}{x,y} and \pdv[2,1]{f}{x,y}.
 * With a star it is written on one line.
 */
const derivative = (sign, many) => (read) => {
  const star = read.star()
  const order = read.option()
  const first = read.arg()
  const second = read.hasArg() ? read.arg() : undefined
  const of = second === undefined ? "" : first
  const by = listed(second ?? first)
  if (many && second !== undefined && read.hasArg()) by.push(read.arg())
  const orders = order ? listed(order) : []
  if (orders.length > 1 && orders.length !== by.length) mistake(`[${order}] needs one order for each variable`)
  if (orders.length === 1 && by.length > 1) mistake(`write the order for each variable, as in \\pdv[2,1]{f}{x,y}`)
  const each = by.map((_, at) => orders[at] || "1")
  const numeric = each.every((n) => /^\d+$/.test(n))
  const total = numeric ? String(each.reduce((sum, n) => sum + Number(n), 0)) : each.filter((n) => n !== "0").join("+")
  const raised = (n) => (n === "1" ? "" : `^{${n}}`)
  const above = `${sign}${raised(total)}${of ? `{${of}}` : ""}`
  const below = by.map((name, at) => `${sign}{${name}}${raised(each[at])}`).join("\\,")
  return star ? `{${above}/${below}}` : `\\frac{${above}}{${below}}`
}

const bracket = (inside) => {
  if (!TALL.test(inside)) return around("\\langle", inside, "\\rangle")
  return `{\\left\\langle ${inside.replace(/(?<!\\)\|/g, "\\,\\middle|\\,")}\\right\\rangle}`
}

/** \bra{a}\ket{b} meets in one line, as it does on paper. */
const bra = (read) => {
  const left = read.arg()
  if (read.next() !== "\\ket" && read.next() !== "\\Ket") return around("\\langle", left, "\\rvert")
  read.skip()
  return bracket(`${left}|${read.arg()}`)
}

/** ^\mu_\nu, each index in a place of its own. */
const staggered = (indices) => {
  const pieces =
    indices.replace(/\s+/g, " ").match(/[\^_]\s*(?:\{(?:[^{}]|\{[^{}]*\})*\}|\\[a-zA-Z]+|[^\s\\])|\s+|./g) ?? []
  return pieces
    .filter((piece) => piece.trim())
    .map((piece) => (/^[\^_]./.test(piece) ? piece : mistake(`write the indices as {^\\mu_\\nu}, not {${indices}}`)))
    .join("{}")
}

const sized = (open, close) => (read) => {
  const star = read.star()
  return around(open, read.arg(), close, star)
}

const vector = (read) => {
  const slanted = read.star()
  return `{${slanted ? "\\boldsymbol" : "\\mathbf"}{${read.arg()}}}`
}
const nabla = "\\nabla"

const commands = {
  ...unitMacros,
  ...colourMacros,

  // Vectors. An upright bold letter, or a slanted one with a star.
  "\\vb": vector,
  "\\vectorbold": vector,
  "\\va": ({ arg }) => `{\\vec{${arg()}}}`,
  "\\vu": ({ arg }) => `{\\hat{\\mathbf{${arg()}}}}`,
  "\\vdot": "\\cdot",
  "\\dotproduct": "\\cdot",
  "\\cross": "\\times",
  "\\crossproduct": "\\times",
  "\\cp": "\\times",

  // Vector calculus. As in the physics package, \div is the divergence and \divisionsymbol the sign for dividing.
  "\\grad": nabla,
  "\\gradient": nabla,
  "\\div": `${nabla}\\cdot`,
  "\\divergence": `${nabla}\\cdot`,
  "\\curl": `${nabla}\\times`,
  "\\laplacian": `${nabla}^2`,
  "\\divisionsymbol": '\\mathbin{\\char"F7}',

  // Differentials and derivatives.
  "\\dd": (read) => {
    const order = read.option()
    return `\\,${D}${order ? `^{${order}}` : ""}${read.hasArg() ? `{${read.arg()}}` : ""}`
  },
  "\\differential": (read) => commands["\\dd"](read),
  "\\dv": derivative(D),
  "\\derivative": derivative(D),
  "\\odv": derivative(D),
  "\\pdv": derivative("\\partial ", true),
  "\\partialderivative": derivative("\\partial ", true),
  "\\fdv": derivative("\\delta "),
  "\\functionalderivative": derivative("\\delta "),

  // Sizes and brackets.
  "\\abs": sized("\\lvert", "\\rvert"),
  "\\norm": sized("\\lVert", "\\rVert"),
  "\\order": ({ arg }) => `\\mathcal{O}${around("(", arg(), ")")}`,
  "\\comm": ({ arg }) => around("[", `${arg()},${arg()}`, "]"),
  "\\commutator": ({ arg }) => around("[", `${arg()},${arg()}`, "]"),
  "\\acomm": ({ arg }) => around("\\{", `${arg()},${arg()}`, "\\}"),
  "\\anticommutator": ({ arg }) => around("\\{", `${arg()},${arg()}`, "\\}"),
  "\\pb": ({ arg }) => around("\\{", `${arg()},${arg()}`, "\\}"),
  "\\poissonbracket": ({ arg }) => around("\\{", `${arg()},${arg()}`, "\\}"),

  // States.
  "\\bra": bra,
  "\\Bra": bra,
  "\\ket": ({ arg }) => around("\\lvert", arg(), "\\rangle"),
  "\\Ket": ({ arg }) => around("\\lvert", arg(), "\\rangle"),
  "\\braket": (read) => {
    const first = read.arg()
    return bracket(!first.includes("|") && read.hasArg() ? `${first}|${read.arg()}` : first)
  },
  "\\ketbra": (read) => {
    const first = read.arg()
    const second = read.hasArg() ? read.arg() : first
    return `${around("\\lvert", first, "\\rangle")}${around("\\langle", second, "\\rvert")}`
  },
  "\\ev": (read) => {
    const what = read.arg()
    if (!read.hasArg()) return bracket(what)
    const state = read.arg()
    return bracket(`${state}|${what}|${state}`)
  },
  "\\mel": ({ arg }) => bracket(`${arg()}|${arg()}|${arg()}`),

  // Tensors, with every index in its own place.
  "\\tensor": (read) => {
    const before = read.option()
    const name = read.arg()
    return `${before ? `{}${staggered(before)}` : ""}{${name}}${staggered(read.arg())}`
  },
  "\\indices": ({ arg }) => staggered(arg()),
  "\\slashed": ({ arg }) => `{\\class{slashed}{${arg()}}}`,

  // Operators that physics.sty names, with the space an operator keeps.
  "\\tr": "\\operatorname{tr}",
  "\\Tr": "\\operatorname{Tr}",
  "\\rank": "\\operatorname{rank}",
  "\\erf": "\\operatorname{erf}",
  "\\Res": "\\operatorname*{Res}",
  "\\sinc": "\\operatorname{sinc}",
  "\\sgn": "\\operatorname{sgn}",
  "\\diag": "\\operatorname{diag}",
}
for (const [long, short] of [
  ["\\expval", "\\ev"],
  ["\\expectationvalue", "\\ev"],
  ["\\matrixel", "\\mel"],
  ["\\matrixelement", "\\mel"],
  ["\\innerproduct", "\\braket"],
  ["\\ip", "\\braket"],
  ["\\dyad", "\\ketbra"],
  ["\\op", "\\ketbra"],
  ["\\outerproduct", "\\ketbra"],
  ["\\absolutevalue", "\\abs"],
  ["\\vectorunit", "\\vu"],
  ["\\vectorarrow", "\\va"],
]) {
  commands[long] = commands[short]
}

/** What a command can take from the LaTeX after it. */
const reader = (context) => {
  const has = (text) => {
    context.consumeSpaces()
    return context.future().text === text
  }
  // Tokens come last first. A command's name must not run into a letter after it.
  const textOf = (tokens) =>
    tokens.reduceRight((text, token) => {
      const gap = /\\[a-zA-Z]+$/.test(text) && /^[a-zA-Z]/.test(token.text) ? " " : ""
      return text + gap + token.text
    }, "")
  return {
    arg: () => textOf(context.consumeArg().tokens),
    hasArg: () => has("{"),
    option: () => {
      if (!has("[")) return undefined
      context.popToken()
      return textOf(context.consumeArg(["]"]).tokens)
    },
    star: () => {
      const starred = context.future().text === "*"
      if (starred) context.popToken()
      return starred
    },
    next: () => {
      context.consumeSpaces()
      return context.future().text
    },
    skip: () => context.popToken(),
  }
}

/** In the form Temml takes them. A fresh copy for each equation keeps a \gdef inside it from reaching the next. */
export const mathMacros = () =>
  Object.fromEntries(
    Object.entries(commands).map(([name, write]) => [
      name,
      typeof write === "string" ? write : (context) => write(reader(context)),
    ]),
  )

export const macroNames = Object.keys(commands)
