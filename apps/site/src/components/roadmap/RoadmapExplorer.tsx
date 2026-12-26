import type { RoadmapSegment, RoadmapStrand } from "@physica/content/roadmap"
import {
  filterRoadmap,
  getRoadmapLayout,
  ROADMAP_ROW_HEIGHT as ROW,
  type RoadmapFilter,
  readRoadmapProgress,
  readRoadmapSubject,
  resolveRoadmapHash,
  roadmapUrl,
} from "@physica/content/roadmap"
import type { MouseEvent, ReactNode } from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

const anchor = (id: string) => `segment-${id.toLowerCase()}`
const PROGRESS_KEY = "physica.roadmap.checklist.v1"
const FILTERS: [RoadmapFilter, string][] = [
  ["all", "Everything"],
  ["physics", "Physics"],
  ["mathematics", "Mathematics"],
]

const textToTop = () => window.scrollTo({ top: 0, behavior: "instant" })
const onPhone = () => window.matchMedia("(max-width: 860px)").matches

export default function RoadmapExplorer({
  segments,
  strands,
  subjectOverviews = [],
  children: content,
}: {
  segments: RoadmapSegment[]
  strands: RoadmapStrand[]
  subjectOverviews?: { id: string; title: string }[]
  children?: ReactNode
}) {
  const [selected, setSelected] = useState("")
  const [domain, setDomain] = useState<RoadmapFilter>("all")
  const [focusedStrand, setFocusedStrand] = useState("")
  const [mobileView, setMobileView] = useState("path")
  const panels = useRef<HTMLDivElement>(null)
  const mapScroller = useRef<HTMLDivElement>(null)
  const graphScroller = useRef<HTMLElement>(null)
  const graphDrag = useRef<{ startX: number; scrollLeft: number } | null>(null)
  const visibleSegments = useMemo(
    () => filterRoadmap(segments, domain, focusedStrand),
    [segments, domain, focusedStrand],
  )
  const strandLabel = (id: string) => {
    const overview = subjectOverviews.find((subject) => subject.id === id)
    if (overview) return overview.title
    const name = id.split("/").at(-1)?.replaceAll("-", " ") ?? id
    return name.charAt(0).toUpperCase() + name.slice(1)
  }
  const strandOptions = strands
    .filter((strand) => domain === "all" || strand.id.startsWith(`${domain}/`))
    .sort((left, right) => strandLabel(left.id).localeCompare(strandLabel(right.id), "en", { sensitivity: "base" }))
  const visibleStrands = useMemo(
    () => strands.filter((strand) => visibleSegments.some((segment) => segment.strand === strand.id)),
    [strands, visibleSegments],
  )
  const { edges, nodeX, laneCount } = useMemo(
    () => getRoadmapLayout(visibleSegments, visibleStrands),
    [visibleSegments, visibleStrands],
  )
  const graphWidth = laneCount * 15 + 25
  const current = segments.find((segment) => segment.id === selected)
  const children = segments.filter((segment) => segment.dependencies.includes(selected))
  const connected = new Set(
    current ? [current.id, ...current.dependencies, ...children.map((segment) => segment.id)] : [],
  )
  for (const edge of edges) {
    if (edge.source === selected) connected.add(edge.target)
    if (edge.target === selected) connected.add(edge.source)
  }
  const byId = new Map(segments.map((segment) => [segment.id, segment]))
  const x = (id: string) => nodeX.get(id) ?? 12

  useEffect(() => {
    const scroller = graphScroller.current
    if (!scroller || !visibleSegments.some((segment) => segment.id === selected)) return
    const revealNode = () => {
      const node = scroller.querySelector<SVGCircleElement>("[data-selected=true]")
      if (!node || !scroller.clientWidth) return
      const center = node.cx.baseVal.value
      const padding = 12
      if (center - padding < scroller.scrollLeft) scroller.scrollLeft = center - padding
      else if (center + padding > scroller.scrollLeft + scroller.clientWidth)
        scroller.scrollLeft = center + padding - scroller.clientWidth
    }
    revealNode()
    const observer = new ResizeObserver(revealNode)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [selected, visibleSegments])
  // Each kind of line is one path, so that lines lying on top of each other don't get darker.
  const lines = [false, true].map((active) =>
    edges
      .filter(({ source, target }) => (source === selected || target === selected) === active)
      .map(({ d }) => d)
      .join(" "),
  )

  const reveal = useCallback((id: string) => {
    const row = document.getElementById(anchor(id))
    if (!row) return
    const scroller = mapScroller.current
    if (!scroller?.clientHeight) return
    const bounds = row.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    const inset = 24
    if (bounds.top < viewport.top + inset)
      scroller.scrollBy({ top: bounds.top - viewport.top - inset, behavior: "instant" })
    else if (bounds.bottom > viewport.bottom - inset)
      scroller.scrollBy({ top: bounds.bottom - viewport.bottom + inset, behavior: "instant" })
  }, [])

  function changeDomain(value: RoadmapFilter) {
    setDomain(value)
    requestAnimationFrame(() => {
      if (current && (value === "all" || current.domain === value)) reveal(current.id)
      else mapScroller.current?.scrollTo({ top: 0, behavior: "instant" })
    })
  }

  function changeStrand(value: string) {
    setFocusedStrand(value)
    setSelected("")
    const url = roadmapUrl(location.href, value, "")
    if (url !== location.pathname + location.search + location.hash) history.pushState(null, "", url)
    mapScroller.current?.scrollTo({ top: 0, behavior: "instant" })
    textToTop()
  }

  function openOverview(subject: string) {
    changeStrand(subject)
    setMobileView("details")
    requestAnimationFrame(() => {
      textToTop()
      document.getElementById("roadmap-overview")?.focus({ preventScroll: true })
    })
  }

  function choose(id: string, hash = `#${anchor(id)}`, openDetails = true) {
    if (!byId.has(id)) return
    const subject =
      focusedStrand && filterRoadmap(segments, "all", focusedStrand).some((segment) => segment.id === id)
        ? focusedStrand
        : ""
    setFocusedStrand(subject)
    if (!visibleSegments.some((segment) => segment.id === id)) {
      if (domain !== "all" && byId.get(id)?.domain !== domain) setDomain("all")
    }
    setSelected(id)
    const url = roadmapUrl(location.href, subject, hash)
    if (url !== location.pathname + location.search + location.hash) history.pushState(null, "", url)
    const mobile = onPhone()
    if (mobile && openDetails) setMobileView("details")
    requestAnimationFrame(() => {
      if (mobile && openDetails) {
        textToTop()
        document.getElementById(`panel-${id.toLowerCase()}`)?.focus({ preventScroll: true })
      } else {
        textToTop()
        reveal(id)
      }
    })
  }

  function showPath() {
    setMobileView("path")
    requestAnimationFrame(() => {
      reveal(selected)
      document.getElementById(anchor(selected))?.focus({ preventScroll: true })
    })
  }
  function followConnection(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]")
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (link.origin !== location.origin || link.pathname !== location.pathname) return
    if (new URL(link.href).searchParams.has("subject") && !link.hash) {
      event.preventDefault()
      openOverview(readRoadmapSubject(link.search, strands))
      return
    }
    const target = resolveRoadmapHash(link.hash, segments)
    if (!target) return
    event.preventDefault()
    choose(target.id, target.hash)
    if (target.hash.includes("--"))
      requestAnimationFrame(() =>
        document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({ block: "nearest" }),
      )
  }

  useEffect(() => {
    function restore() {
      const subject = readRoadmapSubject(location.search, strands)
      const visible = filterRoadmap(segments, "all", subject)
      const target = resolveRoadmapHash(location.hash, visible)
      const match = visible.find((segment) => segment.id === target?.id)
      const heading = document.getElementById(location.hash.slice(1))
      const subjectHeading =
        subject && heading?.closest<HTMLElement>("[data-subject-panel]")?.dataset.subjectPanel === subject
          ? heading
          : null
      const hash = target?.hash ?? (subjectHeading ? location.hash : "")
      const url = roadmapUrl(location.href, subject, hash)
      if (url !== location.pathname + location.search + location.hash) history.replaceState(null, "", url)
      setDomain("all")
      setFocusedStrand(subject)
      setSelected(match?.id ?? "")
      if (match || subject) {
        const mobile = onPhone()
        if (mobile && (match || subject)) setMobileView("details")
        requestAnimationFrame(() => {
          if (match) window.scrollTo({ top: 0, behavior: "instant" })
          if (mobile && match) textToTop()
          else if (match) {
            textToTop()
            reveal(match.id)
          } else textToTop()
          if (subjectHeading) subjectHeading.scrollIntoView({ block: "nearest" })
          if (target?.hash.includes("--"))
            document.getElementById(target.hash.slice(1))?.scrollIntoView({ block: "nearest" })
        })
      }
    }
    restore()
    window.addEventListener("popstate", restore)
    window.addEventListener("hashchange", restore)
    return () => {
      window.removeEventListener("popstate", restore)
      window.removeEventListener("hashchange", restore)
    }
  }, [segments, strands, reveal])

  // The slot contains Astro-rendered MDX, including any hydrated MDX components.
  // Toggle its panels without replacing their DOM or injecting HTML strings.
  useEffect(() => {
    for (const panel of panels.current?.querySelectorAll<HTMLElement>("[data-segment-panel]") ?? []) {
      panel.hidden = panel.dataset.segmentPanel !== selected
    }
    for (const panel of panels.current?.querySelectorAll<HTMLElement>("[data-subject-panel]") ?? []) {
      panel.hidden = Boolean(selected) || panel.dataset.subjectPanel !== focusedStrand
    }
  }, [selected, focusedStrand])

  useEffect(() => {
    const container = panels.current
    if (!container) return
    let completed = new Set<string>()
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "[]")
      completed = readRoadmapProgress(stored)
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...completed]))
    } catch {
      // Keep the checklist usable when browser storage is unavailable.
    }
    for (const panel of container.querySelectorAll<HTMLElement>("[data-segment-panel]")) {
      for (const input of panel.querySelectorAll<HTMLInputElement>('.task-list-item input[type="checkbox"]')) {
        const text = input.closest("li")?.textContent?.trim() ?? "Topic"
        const key = JSON.stringify([panel.dataset.segmentPanel, text])
        input.dataset.progressKey = key
        input.setAttribute("aria-label", text)
        input.disabled = false
        input.checked = completed.has(key)
      }
    }
    function save(event: Event) {
      const input = event.target
      if (!(input instanceof HTMLInputElement) || !input.dataset.progressKey) return
      if (input.checked) completed.add(input.dataset.progressKey)
      else completed.delete(input.dataset.progressKey)
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify([...completed]))
      } catch {
        // Keep the checklist usable when browser storage is unavailable.
      }
    }
    container.addEventListener("change", save)
    return () => container.removeEventListener("change", save)
  }, [])

  const subject = focusedStrand || current?.strand

  return (
    <section data-roadmap className="roadmap split" aria-label="Roadmap" data-view={mobileView}>
      <fieldset className="tabs">
        <legend className="unseen">Show</legend>
        <button type="button" className="button" aria-pressed={mobileView === "path"} onClick={showPath}>
          The path
        </button>
        <button
          type="button"
          className="button"
          aria-pressed={mobileView === "details"}
          onClick={() => setMobileView("details")}
        >
          About this stop
        </button>
      </fieldset>

      <div className="about" id="roadmap-detail">
        {/* Links and checkboxes in the server-rendered MDX retain native keyboard behaviour. */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: Delegates native anchor clicks in the Astro slot. */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: Native anchors already dispatch keyboard clicks. */}
        <div onClick={followConnection}>
          <div id="roadmap-overview" tabIndex={-1} />
          {subject && (
            <p className="place">
              <a href="/roadmap?subject=">All subjects</a>
              {current && (
                <>
                  {" / "}
                  <a href={`?subject=${subject.split("/").at(-1)}`}>{strandLabel(subject)}</a>
                </>
              )}
            </p>
          )}
          {!current && !subjectOverviews.some(({ id }) => id === focusedStrand) && (
            <>
              <h1>{focusedStrand ? strandLabel(focusedStrand) : "How physics connects"}</h1>
              <p className="lead">
                {focusedStrand
                  ? "Choose a stop to see what it covers, what it needs and where it leads."
                  : "Follow the stops from the top and you have a good order. Follow the lines and you see why: one idea opens several others, and later they meet again."}
              </p>
              {!focusedStrand && (
                <ul className="subjects">
                  {strandOptions.map(({ id }) => (
                    <li key={id}>
                      <a href={`?subject=${id.split("/").at(-1)}`}>{strandLabel(id)}</a>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          <div ref={panels}>{content}</div>
        </div>
      </div>

      <div className="map sheet">
        <div className="choose">
          <fieldset>
            <legend className="unseen">Show stops in</legend>
            {FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="button"
                aria-pressed={domain === value}
                aria-controls="roadmap-map"
                onClick={() => changeDomain(value)}
              >
                {label}
              </button>
            ))}
          </fieldset>
          <label>
            <span className="unseen">Subject</span>
            <select className="field" value={focusedStrand} onChange={(event) => changeStrand(event.target.value)}>
              <option value="">All subjects</option>
              {strandOptions.map(({ id }) => (
                <option key={id} value={id}>
                  {strandLabel(id)}
                </option>
              ))}
            </select>
          </label>
          <p aria-live="polite">{visibleSegments.length} stops</p>
        </div>
        <div id="roadmap-map" ref={mapScroller} className="stops">
          {visibleSegments.length === 0 && <p role="status">Nothing matches both of these choices.</p>}
          <section
            ref={graphScroller}
            aria-label="Lines between the stops. Scroll sideways to see them all."
            // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the graph horizontally.
            tabIndex={0}
            className="lines"
            onPointerDown={(event) => {
              if (event.pointerType !== "mouse" || event.button !== 0) return
              graphDrag.current = { startX: event.clientX, scrollLeft: event.currentTarget.scrollLeft }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              if (!graphDrag.current) return
              event.currentTarget.scrollLeft = graphDrag.current.scrollLeft + graphDrag.current.startX - event.clientX
            }}
            onLostPointerCapture={() => {
              graphDrag.current = null
            }}
          >
            <svg width={graphWidth} height={visibleSegments.length * ROW} aria-hidden="true">
              <path d={lines[0]} />
              <path className="active" d={lines[1]} />
              {visibleSegments.map(({ id }, index) => (
                <circle
                  key={id}
                  data-selected={id === selected}
                  data-connected={connected.has(id)}
                  cx={x(id)}
                  cy={index * ROW + ROW / 2}
                  r={id === selected ? 8 : 5}
                />
              ))}
            </svg>
          </section>
          <ol>
            {visibleSegments.map(({ id, title, subject: name }) => (
              <li key={id} style={{ height: ROW }}>
                <button
                  type="button"
                  id={anchor(id)}
                  aria-pressed={selected === id}
                  aria-controls="roadmap-detail"
                  data-connected={connected.has(id)}
                  onClick={() => choose(id)}
                >
                  {title}
                  {!focusedStrand && <small>{name}</small>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
