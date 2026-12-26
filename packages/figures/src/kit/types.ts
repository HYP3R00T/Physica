import type { Pen } from "./pen.ts"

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
}

/** The words that go with a scene. They're read at build time and never sent as part of the figure's code. */
export type About = {
  title: string
  views: Record<string, { title: string; note: string; description: string }>
  controls: Record<string, Control>
  readouts: Record<string, string>
  /** What a lesson can point at with `<Part>`. */
  parts: Record<string, string>
}
