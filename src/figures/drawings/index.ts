// The still drawings of the notes, by name. A note puts one in with <Drawing name="…"> or <Aside drawing="…">.
import { anatomy } from "./anatomy.ts"
import { arrows } from "./arrows.ts"
import { bodies } from "./bodies.ts"
import { components } from "./components.ts"
import { coordinates } from "./coordinates.ts"
import { data } from "./data.ts"
import { dimensions } from "./dimensions.ts"
import { energy } from "./energy.ts"
import { forces } from "./forces.ts"
import type { Drawing } from "./ink.ts"
import { limits } from "./limits.ts"
import { motion } from "./motion.ts"
import { movers } from "./movers.ts"
import { places } from "./places.ts"
import { products } from "./products.ts"
import { quantities } from "./quantities.ts"
import { scales } from "./scales.ts"
import { slopes } from "./slopes.ts"
import { spaces } from "./spaces.ts"
import { sums } from "./sums.ts"
import { uncertainty } from "./uncertainty.ts"
import { units } from "./units.ts"
import { uses } from "./uses.ts"
import { vectors } from "./vectors.ts"
import { wells } from "./wells.ts"

export const drawings: Record<string, Drawing> = {
  ...anatomy,
  ...quantities,
  ...units,
  ...dimensions,
  ...uncertainty,
  ...scales,
  ...data,
  ...vectors,
  ...arrows,
  ...components,
  ...products,
  ...places,
  ...limits,
  ...slopes,
  ...uses,
  ...sums,
  ...spaces,
  ...motion,
  ...coordinates,
  ...movers,
  ...forces,
  ...bodies,
  ...energy,
  ...wells,
}

/** What each one shows, in words. */
export const described = Object.fromEntries(
  Object.entries(drawings).map(([name, { description }]) => [name, description]),
)
