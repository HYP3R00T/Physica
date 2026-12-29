import assert from "node:assert/strict"
import { test } from "vitest"
import { mapRoadmapModules } from "../src/lessons.ts"
import rehypeRoadmapTopics from "../src/markdown/rehype-roadmap-topics.mjs"
import { forwardRoadmap, readRoadmapProgress } from "../src/roadmap/browser.ts"
import { roadmapFileIdentity } from "../src/roadmap/domain.ts"
import { drawStrands, drawSubjects } from "../src/roadmap/strands.ts"
import { getSubjects, studyOrder, unitAddress, wayTo } from "../src/roadmap/study.ts"
import { readTopics } from "../src/roadmap/topics.ts"
import { getVisibleRoadmap, validateRoadmap } from "../src/roadmap/validation.ts"

const entry = (id, dependencies = [], strand = "physics", draft = false) => ({
  id,
  data: { domain: "physics", strand, dependencies, draft },
})
const sort = (entries) => validateRoadmap(entries).map(({ id }) => id)

test("sorts dependencies before dependents regardless of input order", () => {
  const entries = [entry("spectra", ["atoms"]), entry("atoms", ["vectors"]), entry("vectors")]
  assert.deepEqual(sort(entries), ["vectors", "atoms", "spectra"])
  assert.deepEqual(sort(entries.reverse()), ["vectors", "atoms", "spectra"])
})
test("inserts a segment without renaming or ordering existing files", () => {
  assert.deepEqual(sort([entry("lasers", ["spectra"]), entry("atoms"), entry("spectra", ["atoms"])]), [
    "atoms",
    "spectra",
    "lasers",
  ])
})
test("resolves independent roots, branching, merging, and a new strand", () => {
  const entries = [
    entry("merge", ["left", "right"]),
    entry("right", ["root"], "new-strand"),
    entry("left", ["root"]),
    entry("root"),
    entry("independent"),
  ]
  assert.deepEqual(sort(entries), ["independent", "root", "left", "right", "merge"])
})
test("rejects missing dependencies, invalid strand names, repeated links and invalid filenames", () => {
  assert.throws(() => sort([entry("atoms", ["missing"])]), /unknown roadmap segment/)
  assert.throws(() => sort([entry("atoms", [], "invalid strand")]), /Invalid strand/)
  assert.throws(() => sort([entry("root"), entry("atoms", ["root", "root"])]), /Repeated/)
  assert.throws(() => sort([entry("Folder/Atoms")]), /filename/)
})
test("rejects cycles, including disconnected cycles and self-dependencies", () => {
  assert.throws(() => sort([entry("root"), entry("a", ["b"]), entry("b", ["a"])]), /Circular.*a, b/)
  assert.throws(() => sort([entry("self", ["self"])]), /Circular/)
})
test("rejects duplicate IDs", () => {
  assert.throws(() => sort([entry("atoms"), entry("atoms")]), /Duplicate/)
})
test("draft segments remain visible and can be prerequisites", () => {
  const entries = validateRoadmap([entry("draft", [], "physics", true), entry("atoms", ["draft"])])
  assert.deepEqual(
    getVisibleRoadmap(entries).map(({ id }) => id),
    ["draft", "atoms"],
  )
  assert.deepEqual(getVisibleRoadmap(entries)[1].data.dependencies, ["draft"])
})
test("reads saved checklist keys and ignores malformed values", () => {
  assert.deepEqual(
    [
      ...readRoadmapProgress([
        JSON.stringify(["atomic-structure", "Hydrogen"]),
        JSON.stringify(["unavailable-segment", "Saved topic"]),
        "broken",
        null,
      ]),
    ],
    [JSON.stringify(["atomic-structure", "Hydrogen"]), JSON.stringify(["unavailable-segment", "Saved topic"])],
  )
})
test("maps modules to roadmap segments from module metadata", () => {
  const module = {
    id: "demo/index",
    filePath: "content/notes/demo/index.mdx",
    data: { roadmap: "vectors", draft: false },
  }
  const targets = [{ id: "vectors", data: { draft: false } }]
  assert.equal(mapRoadmapModules([module], targets).get("vectors"), module)
  assert.equal(mapRoadmapModules([{ ...module, data: { draft: false } }], targets).size, 0)
  assert.equal(mapRoadmapModules([{ ...module, data: { ...module.data, draft: true } }], targets).size, 1)
  assert.equal(mapRoadmapModules([{ ...module, data: { ...module.data, hide: true } }], targets).size, 0)
})

test("rejects duplicate module mappings, unknown targets and note mappings", () => {
  const module = {
    id: "demo/index",
    filePath: "content/notes/demo/index.mdx",
    data: { roadmap: "vectors", draft: false },
  }
  const targets = [{ id: "vectors", data: { draft: false } }]
  assert.throws(() => mapRoadmapModules([module, { ...module, id: "other/index" }], targets), /linked to both/)
  assert.throws(() => mapRoadmapModules([module], []), /unknown roadmap segment/)
  assert.throws(
    () => mapRoadmapModules([{ ...module, filePath: "content/notes/demo/note.mdx" }], targets),
    /module index/,
  )
  assert.equal(mapRoadmapModules([module], [{ id: "vectors", data: { draft: true } }]).get("vectors"), module)
  assert.equal(mapRoadmapModules([module], [{ id: "vectors", data: { draft: false, hide: true } }]).size, 0)
})

test("derives domains from folders while keeping slugs stable", () => {
  assert.deepEqual(roadmapFileIdentity("mathematics/vectors.mdx"), { id: "vectors", domain: "mathematics" })
  assert.deepEqual(roadmapFileIdentity("physics/vectors.md"), { id: "vectors", domain: "physics" })
  assert.equal(roadmapFileIdentity("mathematics\\vectors.mdx").id, "vectors")
  assert.deepEqual(roadmapFileIdentity("physics/arbitrary/deep/folder/vectors.mdx"), {
    id: "vectors",
    domain: "physics",
  })
  assert.deepEqual(roadmapFileIdentity("physics/arbitrary/index.mdx"), { id: "index", domain: "physics" })
  for (const path of ["vectors.mdx", "chemistry/vectors.mdx", "physics/Bad Name.mdx"])
    assert.throws(() => roadmapFileIdentity(path), /Invalid roadmap path/)
  assert.throws(
    () => validateRoadmap([{ ...entry("bad"), data: { ...entry("bad").data, domain: "chemistry" } }]),
    /Invalid roadmap domain/,
  )
  assert.throws(
    () =>
      validateRoadmap([entry("same"), { ...entry("same"), data: { ...entry("same").data, domain: "mathematics" } }]),
    /Duplicate IDs|Duplicate roadmap/,
  )
})

test("reading succession orders independent topics without adding prerequisites", () => {
  const a = entry("root")
  const b = entry("z-first", ["root"])
  const c = entry("a-next", ["root"])
  c.data.follows = "z-first"
  assert.deepEqual(sort([c, b, a]), ["root", "z-first", "a-next"])
  assert.deepEqual(c.data.dependencies, ["root"])
  b.data.follows = "root"
  assert.deepEqual(sort([c, b, a]), ["root", "z-first", "a-next"])
})

test("reading succession rejects unknown, cross-strand and conflicting links", () => {
  const a = entry("a")
  a.data.follows = "missing"
  assert.throws(() => sort([a]), /follows unknown/)
  a.data.follows = "b"
  assert.throws(() => sort([a, entry("b", [], "different")]), /same domain and strand/)
  const otherDomain = entry("b")
  otherDomain.data.domain = "mathematics"
  assert.throws(() => sort([a, otherDomain]), /same domain and strand/)
  assert.throws(() => sort([a, entry("b", ["a"])]), /Circular/)
  a.data.follows = "a"
  assert.throws(() => sort([a]), /Circular/)
})

test("hidden reading steps are skipped without hiding independent published topics", () => {
  const a = entry("a")
  const b = entry("b", [], "physics", true)
  b.data.hide = true
  b.data.follows = "a"
  const c = entry("c", [], "physics", true)
  c.data.hide = true
  c.data.follows = "b"
  const d = entry("d", ["a"])
  d.data.follows = "c"
  const visible = getVisibleRoadmap(validateRoadmap([d, c, b, a]))
  assert.deepEqual(
    visible.map(({ id }) => id),
    ["a", "d"],
  )
  assert.equal(visible[1].data.follows, "a")
  assert.deepEqual(visible[1].data.dependencies, ["a"])
  assert.equal(d.data.follows, "c")
  a.data.hide = true
  d.data.dependencies = []
  assert.equal(getVisibleRoadmap(validateRoadmap([a, b, c, d]))[0].data.follows, undefined)
})

test("hide overrides both draft statuses and removes dangling dependency links", () => {
  const hiddenDraft = entry("hidden-draft", [], "physics", true)
  hiddenDraft.data.hide = true
  const hiddenFinal = entry("hidden-final")
  hiddenFinal.data.hide = true
  const visibleDraft = entry("visible-draft", ["hidden-draft", "hidden-final"], "physics", true)
  const visible = getVisibleRoadmap(validateRoadmap([hiddenDraft, hiddenFinal, visibleDraft]))
  assert.deepEqual(
    visible.map(({ id }) => id),
    ["visible-draft"],
  )
  assert.deepEqual(visible[0].data.dependencies, [])
  assert.deepEqual(visibleDraft.data.dependencies, ["hidden-draft", "hidden-final"])
})

test("hidden content is excluded before dependency analysis and ordering", () => {
  const hidden = entry("hidden", ["missing"])
  hidden.data.hide = true
  hidden.data.follows = "hidden"
  const visible = entry("a-visible", ["hidden"])
  visible.data.follows = "hidden"
  const independent = entry("z-independent")
  const entries = validateRoadmap(getVisibleRoadmap([hidden, independent, visible]))
  assert.deepEqual(
    entries.map(({ id }) => id),
    ["a-visible", "z-independent"],
  )
  assert.deepEqual(entries[0].data.dependencies, [])
  assert.equal(entries[0].data.follows, undefined)
})

const unit = (id, strand, dependencies = []) => ({
  id,
  title: id,
  strand,
  domain: strand.split("/")[0],
  subject: strand.split("/")[1],
  dependencies,
})

test("mathematics comes before the physics that first uses it, and what physics never uses comes last", () => {
  const maths = (id, dependencies = [], follows = undefined) => ({
    id,
    data: { domain: "mathematics", strand: "calculus", dependencies, follows, draft: false },
  })
  const entries = validateRoadmap([
    maths("arithmetic"),
    maths("derivatives", ["arithmetic"]),
    maths("knots"),
    entry("measuring"),
    entry("motion", ["measuring", "derivatives"]),
  ])
  assert.deepEqual(
    studyOrder(entries).map(({ id }) => id),
    ["arithmetic", "derivatives", "measuring", "motion", "knots"],
  )
  const later = maths("integrals", ["arithmetic"], "derivatives")
  assert.deepEqual(
    studyOrder(validateRoadmap([maths("arithmetic"), later, maths("derivatives"), entry("motion", ["integrals"])])).map(
      ({ id }) => id,
    ),
    ["arithmetic", "derivatives", "integrals", "motion"],
  )
})

test("the order of study stays with a subject until it needs more, and takes mathematics in portions", () => {
  const topic =
    (domain, strand) =>
    (id, dependencies = []) => ({ id, data: { domain, strand, dependencies, draft: false } })
  const maths = topic("mathematics", "algebra")
  const heat = topic("physics", "heat")
  const motion = topic("physics", "motion")
  const long = Array.from({ length: 8 }, (_, index) => maths(`m${index}`, index > 0 ? [`m${index - 1}`] : []))
  const order = (entries) => studyOrder(validateRoadmap(entries)).map(({ id }) => id)
  assert.deepEqual(
    order([
      motion("a-forces"),
      heat("b-warmth"),
      motion("c-work", ["a-forces"]),
      heat("d-engines", ["b-warmth", "c-work"]),
    ]),
    ["a-forces", "c-work", "b-warmth", "d-engines"],
  )
  // Eight units of mathematics are too many to put before the first unit of physics.
  assert.deepEqual(order([motion("a-forces"), ...long, motion("c-work", ["m7"])]), [
    "a-forces",
    ...long.map(({ id }) => id),
    "c-work",
  ])
})

test("a strand runs from its first unit to the last that uses it, and bends into the subjects that need it", () => {
  const units = [
    unit("numbers", "mathematics/algebra"),
    unit("motion", "physics/mechanics", ["numbers"]),
    unit("forces", "physics/mechanics", ["motion", "numbers"]),
    unit("groups", "mathematics/algebra", ["numbers"]),
    unit("fields", "physics/electromagnetism", ["forces"]),
  ]
  const { passages, strands, joins, lanes } = drawStrands(units)
  assert.deepEqual(
    passages.map(({ strand, first, units: own }) => [strand, first, own.length]),
    [
      ["mathematics/algebra", 0, 1],
      ["physics/mechanics", 1, 2],
      ["mathematics/algebra", 3, 1],
      ["physics/electromagnetism", 4, 1],
    ],
  )
  assert.deepEqual(
    strands.map(({ id, first, last, isLent }) => [id, first, last, isLent]),
    [
      ["mathematics/algebra", 0, 3, false],
      ["physics/mechanics", 1, 4, true],
      ["physics/electromagnetism", 4, 4, false],
    ],
  )
  assert.deepEqual(
    joins.map(({ from, to, isFirst }) => [from, to, isFirst]),
    [
      ["numbers", "motion", true],
      ["numbers", "forces", false],
      ["forces", "fields", true],
    ],
  )
  assert.equal(lanes, 3)
  assert.equal(strands[0].lane, 0)
})

test("the drawing of subjects leaves out a link that another one carries, but never the strongest", () => {
  const units = [
    unit("numbers", "mathematics/algebra"),
    unit("motion", "physics/mechanics", ["numbers"]),
    unit("ripples", "physics/waves", ["motion"]),
    unit("fields", "physics/electromagnetism", ["ripples", "motion"]),
    unit("lenses", "physics/optics", ["ripples"]),
    unit("lasers", "physics/optics", ["ripples", "fields", "motion"]),
  ]
  const { rows, strands } = drawSubjects(getSubjects(units))
  assert.deepEqual(
    rows.map(({ id, dependencies }) => [id, dependencies]),
    [
      ["mathematics/algebra", []],
      ["physics/mechanics", ["mathematics/algebra"]],
      ["physics/waves", ["physics/mechanics"]],
      ["physics/electromagnetism", ["physics/waves"]],
      ["physics/optics", ["physics/waves", "physics/electromagnetism"]],
    ],
  )
  assert.equal(strands[0].lane, 0)
})

test("a subject knows what it grows from and leads to, strongest first, and never both for one subject", () => {
  const units = [
    unit("motion", "physics/mechanics"),
    unit("limits", "mathematics/calculus"),
    unit("forces", "physics/mechanics", ["motion", "limits"]),
    unit("fields", "physics/electromagnetism", ["forces"]),
    unit("light", "physics/electromagnetism", ["fields", "limits"]),
    unit("charges", "physics/electromagnetism", ["limits"]),
    unit("plasma-motion", "physics/mechanics", ["fields"]),
  ]
  const subjects = getSubjects(units, new Map([["physics/mechanics", "Classical mechanics"]]))
  assert.deepEqual(
    subjects.map(({ slug, title, from, to }) => [slug, title, from, to]),
    [
      ["mechanics", "Classical mechanics", ["mathematics/calculus"], ["physics/electromagnetism"]],
      ["calculus", "calculus", [], ["physics/electromagnetism", "physics/mechanics"]],
      ["electromagnetism", "electromagnetism", ["mathematics/calculus", "physics/mechanics"], []],
    ],
  )
  assert.equal(unitAddress(units[4]), "/roadmap/electromagnetism/light")
  assert.deepEqual(
    wayTo(units, "light").map(({ id }) => id),
    ["motion", "limits", "forces", "fields"],
  )
  assert.throws(
    () => getSubjects([unit("a", "physics/optics"), unit("b", "mathematics/optics")]),
    /Two roadmap subjects/,
  )
  assert.throws(() => getSubjects([unit("a", "physics/units")]), /address of the page/)
})

test("addresses from when the roadmap was one page lead to the right page", () => {
  const units = [unit("oscillations", "physics/classical-mechanics"), unit("lasers", "physics/optics")]
  const forward = (search, hash) => forwardRoadmap(search, hash, units)
  assert.equal(forward("", "#segment-oscillations"), "/roadmap/classical-mechanics/oscillations")
  assert.equal(forward("?subject=optics", "#segment-Lasers--reading"), "/roadmap/optics/lasers#reading")
  assert.equal(forward("?subject=optics", ""), "/roadmap/optics")
  assert.equal(forward("?subject=optics", "#segment-missing"), "/roadmap/optics")
  for (const [search, hash] of [
    ["", ""],
    ["?subject=alchemy", ""],
    ["", "#segment-missing"],
    ["", "#%broken"],
  ])
    assert.equal(forward(search, hash), undefined)
})

test("a unit's list of topics becomes names to open, in groups", () => {
  const text = (value) => ({ type: "text", value })
  const tag = (tagName, children, properties = {}) => ({ type: "element", tagName, properties, children })
  const item = (name) =>
    tag("li", [tag("input", []), text(` ${name}\n`), tag("ul", [tag("li", [text("A point")])])], {
      className: ["task-list-item"],
    })
  const tree = () => ({
    type: "root",
    children: [
      tag("h2", [text("What to study")]),
      tag("h3", [text("First")]),
      tag("ul", [item("Newton's rings"), item("Lenses")]),
      tag("h3", [text("Second")]),
      tag("ul", [item("Mirrors")]),
      tag("h2", [text("Reading")]),
    ],
  })
  const changed = tree()
  rehypeRoadmapTopics()(changed, { path: "/project/content/roadmap/physics/optics/light.mdx" })
  assert.deepEqual(
    changed.children.map(({ tagName }) => tagName),
    ["div", "h2"],
  )
  const [first, second] = changed.children[0].children
  assert.deepEqual(
    first.children.map(({ tagName }) => tagName),
    ["h2", "div"],
  )
  assert.deepEqual(
    first.children[1].children.map(({ tagName, properties }) => [tagName, properties.id]),
    [
      ["details", "newtons-rings"],
      ["details", "lenses"],
    ],
  )
  assert.equal(second.children[1].children.length, 1)
  const note = tree()
  rehypeRoadmapTopics()(note, { path: "/project/content/notes/light.mdx" })
  assert.deepEqual(note, tree())
})

test("search reads the same topics and names as the page", () => {
  const body = "## What to study\n\n### First\n\n- [ ] Newton's rings\n    - Bright and *dark* rings\n- [ ] Lenses\n"
  assert.deepEqual(readTopics(body), [
    { title: "Newton's rings", slug: "newtons-rings", points: ["Bright and dark rings"] },
    { title: "Lenses", slug: "lenses", points: [] },
  ])
})
