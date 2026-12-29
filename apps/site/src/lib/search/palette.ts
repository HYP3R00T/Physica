import { everydayWords } from "@physica/content/roadmap/everyday"
import Fuse from "fuse.js"
import { find, group, options } from "./find"
import type { SearchIndex, SearchItem } from "./types"

/** Bring the open search box to life. */
export async function start(dialog: HTMLDialogElement) {
  const input = dialog.querySelector("input")
  const status = dialog.querySelector("[role=status]")
  const results = dialog.querySelector("[data-results]")
  if (!input || !status || !results) return

  const response = await fetch("/api/search-index.json", { cache: "no-cache" })
  if (!response.ok) throw new Error(`The list of pages answered ${response.status}`)
  const { items }: SearchIndex = await response.json()
  const fuse = new Fuse(items, options)
  let filter = "all"

  const line = (item: SearchItem) => {
    const link = document.createElement("a")
    const title = document.createElement("strong")
    const about = document.createElement("span")
    link.href = item.url
    title.textContent = item.title
    about.textContent = item.type === "article" ? "" : item.moduleTitle
    link.append(title, about)
    const row = document.createElement("li")
    row.append(link)
    return row
  }

  const show = () => {
    const query = input.value.trim()
    const covered = everydayWords[query.toLowerCase()]
    const matches = query ? find(items, fuse, covered ?? query) : items
    const { groups, shown, total } = group(matches, filter)
    results.replaceChildren(
      ...groups.flatMap(({ label, items }) => {
        const heading = document.createElement("h2")
        const list = document.createElement("ul")
        heading.textContent = label
        list.append(...items.map(line))
        return [heading, list]
      }),
    )
    if (total === 0) status.textContent = "Nothing found. Try another word."
    else if (!query) status.textContent = "Type a word, or choose from the list."
    else if (covered) status.textContent = `“${query}” is part of ${covered}`
    else if (total > shown) status.textContent = `The best ${shown} of ${total} results`
    else status.textContent = total === 1 ? "1 result" : `${total} results`
    results.parentElement?.scrollTo(0, 0)
  }

  input.addEventListener("input", show)
  for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-filter]")) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter ?? "all"
      for (const other of dialog.querySelectorAll("[data-filter]"))
        other.setAttribute("aria-pressed", String(other === button))
      show()
    })
  }

  // The arrow keys walk through the results, and Enter in the box opens the first one.
  dialog.addEventListener("keydown", (event) => {
    const links = [...results.querySelectorAll("a")]
    if (event.key === "Enter" && event.target === input) links[0]?.click()
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (at < 0 && event.target !== input) return
    event.preventDefault()
    const next = links[Math.min(at + step, links.length - 1)]
    ;(next ?? input).focus()
  })
  // A link to another place on this same page doesn't leave it, so the box has to close itself.
  results.addEventListener("click", () => dialog.close())
  show()
}
