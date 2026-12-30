// The still drawings of the notes, by name. A note puts one in with <Drawing name="…"> or <Aside drawing="…">.
import { anatomy } from "./anatomy.ts"
import { data } from "./data.ts"
import { dimensions } from "./dimensions.ts"
import type { Drawing } from "./ink.ts"
import { quantities } from "./quantities.ts"
import { scales } from "./scales.ts"
import { uncertainty } from "./uncertainty.ts"
import { units } from "./units.ts"
import { vectors } from "./vectors.ts"

export const drawings: Record<string, Drawing> = {
  ...anatomy,
  ...quantities,
  ...units,
  ...dimensions,
  ...uncertainty,
  ...scales,
  ...data,
  ...vectors,
}

/** What each one shows, in words. */
export const described = Object.fromEntries(
  Object.entries(drawings).map(([name, { description }]) => [name, description]),
)
