// Opens every unit in place to show its topics, or closes them again. The unit being read stays where it is, and the rest makes
// room around it. The attribute on the root decides what shows, so a page can start either way before it is drawn.
export type Depth = "units" | "topics"

const KEY = "physica.roadmap.show"
const TIME = 700
const EASE = "cubic-bezier(0.45, 0.05, 0.2, 1)"
const root = document.documentElement

/** What moves, each piece on its own: the rule above a subject, its name, a unit with its topics, and whatever follows. */
const pieces = () => [
  ...[...document.querySelectorAll<HTMLElement>(".groups > section")].map((part) => ({ part, pseudo: "::before" })),
  ...[...document.querySelectorAll<HTMLElement>(".groups h2, .units > ol > li, .depth ~ .prose, .foot")].map(
    (part) => ({
      part,
      pseudo: undefined,
    }),
  ),
]

let running: Animation[] = []
let land: (() => void) | undefined
const settle = () => {
  for (const animation of running) animation.cancel()
  running = []
  land?.()
  land = undefined
}

export const shown = (): Depth => (root.dataset.show === "topics" ? "topics" : "units")
const set = (depth: Depth) => {
  if (depth === "topics") root.dataset.show = depth
  else delete root.dataset.show
}

export function show(depth: Depth, controls: HTMLElement) {
  settle()
  if (depth === shown()) return
  try {
    sessionStorage.setItem(KEY, depth)
  } catch {
    // The next page starts with units.
  }
  const all = pieces()
  const tops = () => all.map(({ part }) => part.getBoundingClientRect().top)
  const from = scrollY
  const before = tops()

  // At the top of the page nothing scrolls. Further down, the first unit in sight is the one being read.
  const edge = controls.getBoundingClientRect().bottom
  const isBelow = before.some((top) => top < edge - 1)
  const held = isBelow ? all.findIndex(({ part }, index) => part.matches("li") && before[index] >= edge - 8) : -1
  set(depth)
  if (held >= 0) scrollTo(0, scrollY + tops()[held] - before[held])
  const to = scrollY
  const after = tops()
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

  // Both ways play on the open page, one of them backwards, so the topics are there to be seen while they fold.
  const isOpening = depth === "topics"
  if (!isOpening) {
    set("topics")
    scrollTo(0, from)
    land = () => {
      const since = scrollY - from
      set("units")
      scrollTo(0, to + since)
    }
  }
  const open = isOpening ? after : before
  const closed = isOpening ? before : after
  const play = (part: Element, away: Keyframe, pseudoElement?: string, easing = EASE) => {
    const here = Object.fromEntries(Object.keys(away).map((name) => [name, name === "opacity" ? 1 : "none"]))
    running.push(
      part.animate(isOpening ? [away, here] : [here, away], { duration: TIME, easing, fill: "both", pseudoElement }),
    )
  }
  const inSight = (top: number, bottom: number) => bottom > -40 && top < innerHeight + 40
  const moves = all.flatMap(({ part, pseudo }, index) => {
    const height = pseudo ? 1 : part.offsetHeight
    const first = Math.min(open[index], closed[index])
    const last = Math.max(open[index], closed[index]) + height
    if (!inSight(first, last)) return []
    const topics = part.querySelector<HTMLElement>(":scope > .topics-of")
    const box = topics?.getBoundingClientRect()
    const items = topics && box && inSight(open[index], open[index] + height) ? [...topics.children] : []
    return {
      part,
      pseudo,
      topics,
      by: closed[index] - open[index],
      items: items.map((item) => ({ item, down: item.getBoundingClientRect().top - (box?.top ?? 0) })),
    }
  })
  for (const move of moves) {
    play(move.part, { transform: `translateY(${move.by}px)` }, move.pseudo)
    if (!move.topics) continue
    // Those that are out of sight on the open page would only fly past.
    if (move.items.length === 0)
      running.push(move.topics.animate({ opacity: [0, 0] }, { duration: TIME, fill: "both" }))
    else
      play(
        move.topics,
        { opacity: 0 },
        undefined,
        isOpening ? "cubic-bezier(0.6, 0, 0.6, 1)" : "cubic-bezier(0.2, 0.6, 0.3, 1)",
      )
    for (const { item, down } of move.items) play(item, { transform: `translateY(${-down}px)` })
  }
  const mine = running
  Promise.all(mine.map(({ finished }) => finished)).then(
    () => mine === running && settle(),
    () => {},
  )
}
