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

/** Lists of topics become names to open, in two columns that stay where they are when one of them opens. */
export default function rehypeRoadmapTopics() {
  return (tree, file) => {
    if (!/\/content\/roadmap\//.test(String(file.path ?? "").replaceAll("\\", "/"))) return
    const start = tree.children.findIndex((node) => isTag(node, "h2") && textOf(node).trim() === "What to study")
    if (start < 0) return
    const after = tree.children.findIndex((node, index) => index > start && isTag(node, "h2"))
    const end = after < 0 ? tree.children.length : after

    const groups = []
    for (const node of tree.children.slice(start + 1, end)) {
      if (isSpace(node)) continue
      if (isTag(node, "h3") || groups.length === 0) groups.push(element("section", {}, []))
      const group = groups.at(-1)
      // The page's title is the only heading above these.
      if (isTag(node, "h3")) group.children.push({ ...node, tagName: "h2" })
      else if (isTag(node, "h4")) group.children.push({ ...node, tagName: "h3" })
      else if (isTag(node, "ul") && node.children.some(isTopic)) {
        group.children.push(
          ...node.children.filter((item) => !isSpace(item)).map((item) => (isTopic(item) ? topic(item) : item)),
        )
      } else group.children.push(node)
    }

    const height = (list) => list.reduce((sum, { children }) => sum + children.length + 1, 0)
    const taller = (split) => Math.max(height(groups.slice(0, split)), height(groups.slice(split)))
    let split = groups.length
    for (let index = 1; index < groups.length; index += 1) if (taller(index) < taller(split)) split = index
    const columns = [groups.slice(0, split), groups.slice(split)].filter((list) => list.length > 0)
    const topics = element(
      "div",
      { className: ["topics"] },
      columns.map((list) => element("div", {}, list)),
    )
    tree.children.splice(start, end - start, topics)
  }
}
