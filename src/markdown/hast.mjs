export const classesOf = (node) => {
  const className = node?.properties?.className
  return Array.isArray(className) ? className : []
}

export const hasClass = (node, className) => classesOf(node).includes(className)

export const textOf = (node) => {
  if (node.type === "text") return node.value
  if (!Array.isArray(node.children)) return ""
  return node.children.map(textOf).join("")
}

/** The display equation in this node: itself, or the one inside its `pre`. */
export const displayMathIn = (node) => {
  if (hasClass(node, "math-display")) return node
  if (node.tagName !== "pre" || !Array.isArray(node.children)) return undefined
  return node.children.find((child) => child.type === "element" && hasClass(child, "math-display"))
}
