import type { Scene } from "./kit/types.ts"
import { pendulum } from "./pendulum/scene.ts"

/** Every figure's drawing code, for building the site. In the browser, `lesson.ts` loads them one at a time instead. */
export const scenes: Record<string, Scene> = { pendulum }
export type FigureName = keyof typeof scenes
