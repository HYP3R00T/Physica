// Draws the line that runs down the home page. The weight swings in real time while it is on the screen, and the rest of the
// line follows the reader down. Nothing is drawn while neither moves.
import { breaks, ease, traceOf } from "./trace.ts"

const line = (x: (y: number) => number, from: number, to: number, step: number) => {
  let path = ""
  for (let y = from; y <= to; y += step) path += `${path ? "L" : "M"}${x(y).toFixed(1)} ${y.toFixed(1)}`
  return path
}

type Shape = SVGElement

export function startLine(page: HTMLElement) {
  const part = <T extends Element>(name: string) => page.querySelector<T>(`[data-line="${name}"]`)
  const [picture, opening, note] = [part<Shape>("picture"), part<HTMLElement>("opening"), part<HTMLElement>("note")]
  const sections = [...page.querySelectorAll("[data-part]")]
  if (!picture || !opening || !note || sections.length !== 7) return
  const [drawn, live, still, left, right, open, hook, string, weight, pen, ink] = [
    ...["drawn", "live", "still", "left", "right", "open", "hook", "string", "weight", "pen", "ink"],
  ].map((name) => part<Shape>(name))
  const set = (element: SVGElement | null, values: Record<string, string | number>) => {
    for (const [name, value] of Object.entries(values)) element?.setAttribute(name, String(value))
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  const narrow = matchMedia("(max-width: 860px)")

  /** Measure the page, draw what never moves, and return how to draw the rest. */
  const lay = () => {
    const small = narrow.matches
    const width = page.clientWidth
    const top = page.getBoundingClientRect().top
    const boxes = sections.map((section) => section.getBoundingClientRect())
    const header = opening.getBoundingClientRect()
    const foot = header.bottom - top
    const inner = opening.clientWidth
    const start = small ? foot - 170 : Math.min(header.height * 0.55, 470)
    const hang = small ? foot - 400 : -30
    const wide = small ? 78 : Math.min(150, inner * 0.1)
    const centre = small ? width * 0.44 : (width - inner) / 2 + inner * 0.74
    // On a phone the words fill their section from the top, so each change comes a little before them.
    const parts = boxes.map((box) => box.top - top - (small ? 60 : 0))
    const end = boxes[6].bottom - top - (small ? 90 : 60)
    // There the line also moves aside, to run beside the words.
    const aside = (y: number) => (small ? ease(start + 10, parts[0] + 50, y) : 0)
    const course = {
      start,
      end,
      parts,
      middle: (y: number) => centre + (52 - centre) * aside(y),
      reach: (y: number) => wide + (24 - wide) * aside(y),
      wave: small ? 120 : 210,
      fine: small ? 0.42 : 1,
    }
    const { at, pair } = traceOf(course)
    const [, heat, light, , , two, last] = parts

    set(still, { d: line(at, light, two, 1) })
    set(left, { d: line((y) => pair(y, -1), two, last, 1.5) })
    set(right, { d: line((y) => pair(y, 1), two, last, 1.5) })
    set(open, {
      d: breaks(last, end)
        .map(([from, to]) => `M${course.middle(from)} ${from}V${to}`)
        .join(""),
    })
    set(hook, { d: small ? `M${centre - 16} ${hang}h32` : "" })
    set(weight, { r: small ? 9 : 12, cy: start })
    set(ink, { y2: end })
    const turns = [heat, heat + 200, light + 60, light + 260, two - 60, two + 60]
    for (const [index, stop] of [...(ink?.children ?? [])].entries())
      stop.setAttribute("offset", String(turns[index] / end))
    note.style.left = `${small ? width - 146 : centre + wide + 34}px`
    note.style.top = `${small ? start + 26 : start - 18}px`
    note.hidden = false
    note.hidden = !small && centre + wide + 34 + note.offsetWidth > width - 10

    let begun = false
    return {
      /** Draw it `time` seconds after the start, and say whether the swing is on the screen. */
      draw: (time: number) => {
        const seen = innerHeight - page.getBoundingClientRect().top
        const soon = Math.min(start + innerHeight * 0.4, seen)
        const down = calm.matches ? end : Math.min(end, Math.max(seen - innerHeight * 0.3, soon))
        const moves = seen - innerHeight < light
        if (moves || !begun) {
          begun = true
          const x = at(start, time)
          set(live, { d: line((y) => at(y, time), start, light, 3) })
          set(string, { d: `M${centre} ${hang}L${x} ${start}` })
          set(weight, { cx: x })
        }
        const x = down < two ? at(down, time) : down < last ? pair(down, -1) : course.middle(down)
        set(drawn, { height: Math.max(0, down) })
        set(pen, { cx: x, cy: down, r: 4, opacity: down >= end || down < start + 40 ? 0 : 1 })
        return moves
      },
    }
  }

  let laid = lay()
  let frame = 0
  const tick = (now: number) => {
    frame = 0
    if (laid.draw(calm.matches ? 0.15 : now / 1000) && !calm.matches) wake()
  }
  const wake = () => {
    if (frame === 0) frame = requestAnimationFrame(tick)
  }
  new ResizeObserver(() => {
    laid = lay()
    wake()
  }).observe(page)
  addEventListener("scroll", wake, { passive: true })
  calm.addEventListener("change", wake)
}
