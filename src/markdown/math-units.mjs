// Numbers and units as siunitx writes them: \num, \unit, \qty, \ang and their older names. Each turns into plain LaTeX.

const UNITS = {
  // SI base units, and the derived ones with names of their own.
  metre: "m",
  meter: "m",
  gram: "g",
  second: "s",
  ampere: "A",
  kelvin: "K",
  mole: "mol",
  candela: "cd",
  hertz: "Hz",
  newton: "N",
  pascal: "Pa",
  joule: "J",
  watt: "W",
  coulomb: "C",
  volt: "V",
  farad: "F",
  ohm: "\\Omega",
  siemens: "S",
  weber: "Wb",
  tesla: "T",
  henry: "H",
  lumen: "lm",
  lux: "lx",
  becquerel: "Bq",
  gray: "Gy",
  sievert: "Sv",
  katal: "kat",
  radian: "rad",
  steradian: "sr",
  degreeCelsius: "°C",
  celsius: "°C",
  // Units used beside the SI.
  minute: "min",
  hour: "h",
  day: "d",
  year: "yr",
  litre: "L",
  liter: "L",
  tonne: "t",
  hectare: "ha",
  electronvolt: "eV",
  dalton: "Da",
  atomicmassunit: "u",
  astronomicalunit: "au",
  parsec: "pc",
  lightyear: "ly",
  angstrom: "Å",
  barn: "b",
  bar: "bar",
  atmosphere: "atm",
  gauss: "G",
  bel: "B",
  decibel: "dB",
  bit: "bit",
  byte: "B",
  percent: "\\%",
  degree: "°",
  arcminute: "′",
  arcsecond: "″",
}
const PREFIXES = {
  quecto: "q",
  ronto: "r",
  yocto: "y",
  zepto: "z",
  atto: "a",
  femto: "f",
  pico: "p",
  nano: "n",
  micro: "µ",
  milli: "m",
  centi: "c",
  deci: "d",
  deca: "da",
  hecto: "h",
  kilo: "k",
  mega: "M",
  giga: "G",
  tera: "T",
  peta: "P",
  exa: "E",
  zetta: "Z",
  yotta: "Y",
  ronna: "R",
  quetta: "Q",
}
// siunitx also has short names for the units used most.
const SHORT = { kg: "kilogram", eV: "electronvolt" }
/** Written against the number, without a space. */
const TIGHT = /^[°′″]$/

const mistake = (message) => {
  throw new Error(message)
}

/** Thin spaces between groups of three digits, once there are five or more. */
const grouped = (digits, fromLeft) => {
  if (digits.length < 5) return digits
  return digits.replace(fromLeft ? /(\d{3})(?=\d)/g : /(\d)(?=(?:\d{3})+$)/g, "$1\\,")
}

const plainNumber = (text) => {
  const parts = text.match(/^([-+]?)(\d*)(?:\.(\d*))?(?:\((\d+)\))?(?:[eEdD]([-+]?\d+))?$/)
  const [, sign, whole, decimals, uncertain, power] = parts ?? []
  if (!parts || (!whole && !decimals && !power)) {
    return mistake(
      text.includes(",")
        ? `write the number ${text} without commas: \\num adds the spaces between thousands`
        : `"${text}" is not a number. Write one like 6.02e23, -1.5, 1.23(4) or 5.0 +- 0.1`,
    )
  }
  let written = `${sign}${grouped(whole || (decimals ? "0" : ""), false)}`
  if (decimals) written += `.${grouped(decimals, true)}`
  if (uncertain) written += `(${uncertain})`
  if (!power) return written
  const ten = `10^{${power.replace("+", "")}}`
  return whole || decimals ? `${written}\\times ${ten}` : `${sign}${ten}`
}

/** 5.0 +- 0.1, 3 x 4 and 6.02e23. */
const writeNumber = (source) => {
  const text = source
    .replace(/\s+/g, "")
    .replace(/\\pm(?![a-zA-Z])|±|\+-/g, "±")
    .replace(/\\times(?![a-zA-Z])|×/g, "x")
  const tail = text.includes("±") && text.match(/^\(?([^()]*±[^()]*)\)?([eE][-+]?\d+)$/)
  if (tail) return `(${writeNumber(tail[1])})\\times ${plainNumber(tail[2])}`
  return text
    .split("x")
    .map((factor) => factor.split("±").map(plainNumber).join("\\pm "))
    .join("\\times ")
}

const words = Object.keys({ ...UNITS, ...PREFIXES }).sort((a, b) => b.length - a.length)

/** \kilogram is one word for \kilo\gram. */
const nameOf = (word) => {
  const name = SHORT[word] ?? word
  if (UNITS[name]) return UNITS[name]
  const prefix = words.find((start) => PREFIXES[start] && name.startsWith(start) && UNITS[name.slice(start.length)])
  return prefix && PREFIXES[prefix] + UNITS[name.slice(prefix.length)]
}

const upright = (symbol) =>
  symbol.replace(/\\[a-zA-Z]+|[a-zA-ZÅ]+/g, (part) => (part.startsWith("\\") ? part : `\\mathrm{${part}}`))

/** \metre\per\second\squared, or the symbols themselves: m/s^2, m.s^-2 and kg m^2. */
const writeUnit = (source, perSymbol = false) => {
  const pieces = source.match(/\\[a-zA-Z]+|\\.|\^\s*(?:\{[^{}]*\}|[-+]?\d+)|\{[^{}]*\}|[a-zA-ZµμΩÅ°′″%]+|[./*·~\s]|./gu)
  const units = []
  let prefix = ""
  let below = false
  let always = false
  let power = ""
  const add = (symbol) => {
    units.push({ symbol: prefix + symbol, power, below: below || always })
    prefix = power = ""
    below = false
  }
  for (let at = 0; at < (pieces ?? []).length; at += 1) {
    const piece = pieces[at]
    const last = units.at(-1)
    const raise = (by) => {
      if (!last) mistake(`the unit "${source}" starts with a power`)
      last.power = by
    }
    const word = piece.match(/^\\([a-zA-Z]+)$/)?.[1]
    if (/^[\s.*·~]$/.test(piece) || word === "cdot" || piece === "\\,") continue
    if (piece === "/") always = true
    else if (piece.startsWith("^")) raise(piece.replace(/[\^{}\s]/g, ""))
    else if (word === "per") below = true
    else if (word === "squared") raise("2")
    else if (word === "cubed") raise("3")
    else if (word === "square") power = "2"
    else if (word === "cubic") power = "3"
    else if (word === "tothe" || word === "raiseto") {
      at += 1
      const by = (pieces[at] ?? "").replace(/[{}\s]/g, "")
      if (word === "tothe") raise(by)
      else power = by
    } else if (word === "mu") prefix += "µ"
    else if (word === "Omega") add("\\Omega")
    else if (word === "mathrm" || word === "text") continue
    else if (PREFIXES[word]) prefix += PREFIXES[word]
    else if (word)
      add(nameOf(word) ?? mistake(`there is no unit \\${word}. Write its symbol instead, as in \\unit{m/s}`))
    else if (piece.startsWith("{")) add(piece.slice(1, -1).trim())
    else if (piece === "%" || piece === "\\%") add("\\%")
    else if (/^[a-zA-ZµμΩÅ°′″]/u.test(piece)) add(piece.replaceAll("μ", "µ").replaceAll("Ω", "\\Omega "))
    else if (piece === "1" && pieces[at + 1] === "/") continue
    else mistake(`"${piece}" can't be part of the unit "${source}"`)
  }
  if (prefix) mistake(`the unit "${source}" ends with a prefix`)
  if (!units.length) mistake("a unit is empty")

  const slash = perSymbol || source.includes("/")
  const write = ({ symbol, power: by }, turned) => {
    const raised = turned ? (by.startsWith("-") ? by.slice(1) : `-${by || 1}`) : by
    return `${upright(symbol)}${raised ? `^{${raised}}` : ""}`
  }
  if (!slash) return units.map((unit) => write(unit, unit.below)).join("\\,")
  const above = units.filter((unit) => !unit.below).map((unit) => write(unit))
  const under = units.filter((unit) => unit.below).map((unit) => write(unit))
  if (!under.length) return above.join("\\,")
  return `${above.join("\\,") || "1"}/${under.length > 1 ? `(${under.join("\\,")})` : under[0]}`
}

const quantity = (number, unit, perSymbol) => {
  const value = writeNumber(number)
  const symbol = writeUnit(unit, perSymbol)
  const whole = value.includes("\\pm") && !value.startsWith("(") ? `(${value})` : value
  return `{${whole}${TIGHT.test(symbol) ? "" : "\\,"}${symbol}}`
}

const angle = (source) => {
  const marks = ["°", "′", "″"]
  return `{${source
    .split(";")
    .map(
      (part, at) => part.trim() && `${writeNumber(part)}${marks[at] ?? mistake(`\\ang{${source}} has too many parts`)}`,
    )
    .join("")}}`
}

/** `arg()` gives the next argument, and `option()` the one in square brackets, if there is one. */
const withOptions = (write) => (read) => {
  const option = read.option()
  if (option && !/^\s*per-mode\s*=\s*(?:symbol|power)\s*$/.test(option)) {
    mistake(`[${option}] is not an option here. The only one is [per-mode=symbol]`)
  }
  return write(read, /symbol/.test(option ?? ""))
}

const number = withOptions(({ arg }) => `{${writeNumber(arg())}}`)
const unit = withOptions(({ arg }, perSymbol) => `{${writeUnit(arg(), perSymbol)}}`)
const both = withOptions(({ arg, hasArg }, perSymbol) => {
  const value = arg()
  if (!hasArg())
    mistake("\\qty needs a number and a unit, as in \\qty{9.81}{m/s^2}. For brackets that grow, use \\pqty")
  return quantity(value, arg(), perSymbol)
})

export const unitMacros = {
  "\\num": number,
  "\\unit": unit,
  "\\si": unit,
  "\\qty": both,
  "\\SI": both,
  "\\ang": withOptions(({ arg }) => angle(arg())),
  "\\numrange": withOptions(({ arg }) => `{${writeNumber(arg())}\\text{ to }${writeNumber(arg())}}`),
  "\\qtyrange": withOptions(({ arg }, perSymbol) => {
    const [from, to, symbol] = [arg(), arg(), arg()]
    return `{${quantity(from, symbol, perSymbol)}\\text{ to }${quantity(to, symbol, perSymbol)}}`
  }),
}
