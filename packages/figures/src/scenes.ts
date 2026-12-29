import { data } from "./data/scene.ts"
import { dimensions } from "./dimensions/scene.ts"
import type { FlatScene, Scene } from "./kit/types.ts"
import { line } from "./line/scene.ts"
import { pendulum } from "./pendulum/scene.ts"
import { scales } from "./scales/scene.ts"
import { uncertainty } from "./uncertainty/scene.ts"
import { units } from "./units/scene.ts"

/** Every figure's drawing code, for building the site. In the browser, `lesson.ts` loads them one at a time instead. */
export const scenes: Record<string, Scene | FlatScene> = {
  data,
  scales,
  uncertainty,
  dimensions,
  line,
  pendulum,
  units,
}
export type FigureName = keyof typeof scenes
