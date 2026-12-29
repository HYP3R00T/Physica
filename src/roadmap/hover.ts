// Point at a unit or a subject, and its whole way here and what it opens stay dark while the rest waits. Point at the name of a
// subject among its units, and all of its units do, with what they touch.
const drawing = document.querySelector<HTMLElement>("[data-strands]")
if (drawing) {
  const rows = [...drawing.querySelectorAll<HTMLElement>("[data-row]")]
  const needs = rows.map(({ dataset }) => (dataset.needs ?? "").split(" ").filter(Boolean).map(Number))
  const opens = rows.map((_, row) => needs.flatMap((all, other) => (all.includes(row) ? [other] : [])))
  const subjects = rows.map((part) => part.closest<HTMLElement>("[data-subject]")?.dataset.subject)
  const bends = [...drawing.querySelectorAll(".bend")] as HTMLElement[]
  // Over the line of each subject lies a heavy one, for the part of it that the reader asks about.
  const runs = [...drawing.querySelectorAll<HTMLElement>(".wait")].map((wait) => {
    const run = wait.cloneNode() as HTMLElement
    run.className = "run"
    wait.after(run)
    return run
  })
  const sections = [...drawing.querySelectorAll<HTMLElement>("section")]

  const light = (kept?: Set<number>) => {
    const set = (part: Element, isKept: boolean) => {
      part.classList.toggle("is-kept", isKept)
    }
    for (const [row, part] of rows.entries()) set(part, !!kept?.has(row))
    for (const part of sections) set(part, !!part.querySelector(".is-kept"))
    for (const part of bends) set(part, !!kept?.has(Number(part.dataset.from)) && !!kept.has(Number(part.dataset.to)))
    for (const run of runs) {
      const { subject } = run.dataset
      const own = [...(kept ?? [])].filter((row) => subjects[row] === subject)
      const lent = bends.filter((part) => part.dataset.subject === subject && part.classList.contains("is-kept"))
      const [first, last, bend] = [
        Math.min(...own),
        Math.max(...own),
        Math.max(...lent.map(({ dataset }) => Number(dataset.to))),
      ]
      const end = Math.max(last, bend)
      set(run, own.length > 0 && end > first)
      if (!run.classList.contains("is-kept")) continue
      run.classList.toggle("is-lent", bend > last)
      run.style.setProperty("--from", `${first + 1}`)
      run.style.setProperty("--to", `${end + 1}`)
      run.style.setProperty("--head", rows[end].matches("section li:first-child") ? "1" : "0")
    }
    drawing.classList.toggle("is-asked", !!kept)
  }
  const around = (row: number) => {
    const kept = new Set([row])
    for (const reached of kept) for (const need of needs[reached]) kept.add(need)
    for (const opened of opens[row]) kept.add(opened)
    return kept
  }
  const ask = (target: EventTarget | null) => {
    const part = target instanceof Element ? target.closest<HTMLElement>("[data-row], h2 a") : null
    if (!part) return light()
    if (part.dataset.row) return light(around(Number(part.dataset.row)))
    const subject = part.closest<HTMLElement>("[data-subject]")?.dataset.subject
    const own = rows.flatMap((_, row) => (subjects[row] === subject ? [row] : []))
    light(new Set([...own, ...own.flatMap((row) => [...needs[row], ...opens[row]])]))
  }

  let wait: ReturnType<typeof setTimeout>
  drawing.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse") return
    clearTimeout(wait)
    wait = setTimeout(ask, 90, event.target)
  })
  drawing.addEventListener("pointerleave", () => {
    clearTimeout(wait)
    wait = setTimeout(light, 90)
  })
  drawing.addEventListener("focusin", ({ target }) => {
    if ((target as Element).matches(":focus-visible")) ask(target)
  })
  drawing.addEventListener("focusout", () => light())
}
