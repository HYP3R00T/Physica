import Fuse from "fuse.js"
import { expect, test } from "vitest"
import { find, group, options } from "../src/lib/search/find.ts"

const item = (type, title, body = "") => ({ id: title, type, url: `/${title}`, title, moduleTitle: "", tags: [], body })
const items = [
  item("roadmap", "Oscillations"),
  item("note", "How long does a swing take?", "A pendulum swings"),
  item("article", "How people learn"),
  item("module", "Physical quantities"),
]

test("results are grouped, with lessons and notes first", () => {
  const { groups, total } = group(items, "all")
  expect(groups.map(({ label, items }) => [label, items.length])).toEqual([
    ["Lessons and notes", 2],
    ["Roadmap", 1],
    ["Articles", 1],
  ])
  expect(total).toBe(4)
})

test("a filter keeps one group, and a long list says how much it leaves out", () => {
  expect(group(items, "roadmap").groups.map(({ label }) => label)).toEqual(["Roadmap"])
  expect(group(Array(30).fill(items[0]), "all")).toMatchObject({ shown: 24, total: 30 })
})

test("a word in the text finds the page", () => {
  const found = new Fuse(items, options).search("pendulum").map(({ item }) => item.title)
  expect(found[0]).toBe("How long does a swing take?")
})

test("names come before texts, and close words only count when nothing matches", () => {
  const list = [
    ...items,
    item("roadmap", "Simple pendulum"),
    item("roadmap", "Dry friction"),
    item("roadmap", "Black-hole formation"),
    item("roadmap", "Functions"),
  ]
  const found = (query) => find(list, new Fuse(list, options), query).map(({ title }) => title)
  expect(found("pendulum")).toEqual(["Simple pendulum", "How long does a swing take?"])
  expect(found("friction")).toEqual(["Dry friction"])
  expect(found("black hole")).toEqual(["Black-hole formation"])
  expect(found("pendlum")).toContain("Simple pendulum")
})
