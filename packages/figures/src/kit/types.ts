import type { Pen } from "./pen.ts"
import type { Sheet } from "./sheet.ts"

export type Point = [number, number, number]
export type Values = Record<string, number>

/** Where the reader looks from. Angles in degrees; `depth` 0 draws without perspective, as a graph needs. */
export type Camera = { yaw: number; pitch: number; distance: number; x: number; y: number; z: number; depth: number }

export type View = {
  camera: Camera
  /** How strongly each layer shows, from 0 to 1. Layers left out are hidden. */
  show: Record<string, number>
  /** Values this view sets when it opens. Readers can still change them. */
  set?: Values
  /** Wait at the start until the reader presses Release. */
  held?: boolean
  /** Seconds on the clock when the view opens, so that a graph doesn't open empty. */
  start?: number
  /** Go back to `start` after this many seconds. */
  loop?: number
  /** The same thing seen the other way: the object for a graph, the graph for an object. */
  side?: "object" | "graph"
  other?: string
}

export type Frame = {
  time: number
  values: Values
  camera: Camera
  /** How strongly a layer shows right now, while views fade into each other. */
  shown: (layer: string) => number
}

export type Scene = {
  values: Values
  views: Record<string, View>
  draw: (pen: Pen, frame: Frame) => void
  /** Numbers worked out from the values, ready to print. */
  readouts?: Record<string, (values: Values) => string>
}

export type Control = {
  label: string
  min: number
  max: number
  step: number
  unit: string
  /** Offer these instead of a slider. */
  options?: { label: string; value: number }[]
  /** Something to press instead of a slider. */
  press?: true
}

/** The words that go with a scene. They're read at build time and never sent as part of the figure's code. */
export type About = {
  title: string
  views: Record<string, { title: string; note: string; description: string }>
  controls: Record<string, Control>
  readouts: Record<string, string>
  /** What a lesson can point at with `<Part>`. */
  parts: Record<string, string>
  /** What a lesson can ask the reader to do with `<Task>`, and how the figure knows that it's done. */
  tasks?: Record<string, string>
}

export type Room = { width: number; height: number; small: boolean }
export type Spot = { x: number; y: number; time: number }
/** A flat figure as it is right now. `memory` is what it keeps besides the values, such as a line the reader drew. */
export type State<M> = { values: Values; memory: M; room: Room; view: string }

export type FlatFrame<M> = State<M> & {
  /** Seconds on a clock that never stops. */
  now: number
  /** How strongly something shows that belongs to these views, while one view fades into another. */
  on: (...views: string[]) => number
  /** Moves towards a value instead of jumping to it. A higher speed gets there sooner. `from` is where it begins. */
  ease: (name: string, to: number, speed?: number, from?: number) => number
  /** Goes from 0 to 1 in this many seconds, and starts over whenever `again` is something new. */
  run: (name: string, seconds: number, again: string | number) => number
  /** Ask for another picture right after this one. */
  busy: () => void
  /** Say that the numbers on the page have changed. */
  tell: () => void
}

/** A figure drawn flat, in the pixels of the space it has, that the reader works by hand or with the controls. */
// biome-ignore lint/suspicious/noExplicitAny: each figure has a memory of its own kind
export type FlatScene<M = any> = {
  flat: true
  values: Values
  views: Record<string, { set?: Values }>
  memory?: (room: Room) => M
  /** The space has changed. */
  resized?: (state: State<M>) => void
  draw: (sheet: Sheet, frame: FlatFrame<M>) => void
  readouts?: Record<string, (values: Values, memory: M, state: State<M>) => string>
  tasks?: Record<string, (state: State<M>) => { done: boolean; says: string }>
  /** What each control to press does. */
  press?: Record<string, (state: State<M>, now: number) => void>
  /** The reader's finger or mouse on the figure. `down` says whether it takes hold of anything. */
  hand?: {
    down: (at: Spot, state: State<M>) => boolean
    move?: (at: Spot, state: State<M>) => void
    up?: (at: Spot, state: State<M>) => void
  }
}
