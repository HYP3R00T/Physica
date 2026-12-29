import { topicSlug } from "../roadmap/topics.ts"
import { hasClass, textOf } from "./hast.mjs"

const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children })
const isTag = (node, name) => node.type === "element" && node.tagName === name
const isSpace = (node) => node.type === "text" && !node.value.trim()
const isTopic = (node) => isTag(node, "li") && hasClass(node, "task-list-item")

/** One topic: its name, which opens the points under it and a box to tick once it has been studied. */
const topic = (item) => {
  // A list with blank lines between its items puts each name in a paragraph.
  const children = item.children.flatMap((node) => (isTag(node, "p") ? node.children : [node]))
  const lists = children.filter((node) => isTag(node, "ul") || isTag(node, "ol"))
  const name = children.filter((node) => !lists.includes(node) && !isTag(node, "input"))
  const title = name.map(textOf).join("").trim()
  const tick = element("label", { className: ["tick"], hidden: true }, [
    element("input", { type: "checkbox" }, []),
    { type: "text", value: "Studied" },
  ])
  return element("details", { className: ["topic"], id: topicSlug(title) }, [
    element("summary", {}, name),
    ...lists,
    tick,
  ])
}

/** Lists of topics become names to open, in one column, with the name of each group before its own topics. */
export default function rehypeRoadmapTopics() {
  return (tree, file) => {
    if (!/\/content\/roadmap\//.test(String(file.path ?? "").replaceAll("\\", "/"))) return
    const start = tree.children.findIndex((node) => isTag(node, "h2") && textOf(node).trim() === "What to study")
    if (start < 0) return
    const after = tree.children.findIndex((node, index) => index > start && isTag(node, "h2"))
    const end = after < 0 ? tree.children.length : after

    const groups = []
    const begin = (heading) => {
      const list = element("div", {}, [])
      groups.push(element("section", {}, [...heading, list]))
      return list
    }
    let list
    for (const node of tree.children.slice(start + 1, end)) {
      if (isSpace(node)) continue
      // The page's title is the only heading above these.
      if (isTag(node, "h3")) {
        list = begin([{ ...node, tagName: "h2" }])
        continue
      }
      list ??= begin([])
      if (isTag(node, "h4")) list.children.push({ ...node, tagName: "h3" })
      else if (isTag(node, "ul") && node.children.some(isTopic)) {
        list.children.push(
          ...node.children.filter((item) => !isSpace(item)).map((item) => (isTopic(item) ? topic(item) : item)),
        )
      } else list.children.push(node)
    }
    const topics = element("div", { className: ["topics"] }, groups)
    tree.children.splice(start, end - start, topics)
  }
}
