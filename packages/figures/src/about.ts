import { data } from "./data/about.ts"
import { dimensions } from "./dimensions/about.ts"
import type { About } from "./kit/types.ts"
import { line } from "./line/about.ts"
import { pendulum } from "./pendulum/about.ts"
import { scales } from "./scales/about.ts"
import { uncertainty } from "./uncertainty/about.ts"
import { units } from "./units/about.ts"

export type { About, Control } from "./kit/types.ts"

/** The words for every figure: titles, descriptions, controls and the parts a lesson can point at. */
export const about: Record<string, About> = { data, scales, uncertainty, dimensions, line, pendulum, units }
