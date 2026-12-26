import type { About } from "./kit/types.ts"
import { pendulum } from "./pendulum/about.ts"

export type { About, Control } from "./kit/types.ts"

/** The words for every figure: titles, descriptions, controls and the parts a lesson can point at. */
export const about: Record<string, About> = { pendulum }
