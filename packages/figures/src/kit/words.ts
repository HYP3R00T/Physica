// Short ways to write the controls in a figure's `about.ts`.
import type { Control } from "./types.ts"

export const slider = (label: string, min: number, max: number, step: number, unit = ""): Control => ({
  label,
  min,
  max,
  step,
  unit,
})
/** The options are numbered from 0. */
export const choices = (label: string, ...options: string[]): Control => ({
  ...slider(label, 0, options.length - 1, 1),
  options: options.map((option, value) => ({ label: option, value })),
})
export const button = (label: string): Control => ({ ...slider(label, 0, 0, 1), press: true })
