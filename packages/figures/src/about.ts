import { data } from "./data/about.ts"
import type { About } from "./kit/types.ts"
import { line } from "./line/about.ts"
import { pendulum } from "./pendulum/about.ts"
import { scales } from "./scales/about.ts"
import { uncertainty } from "./uncertainty/about.ts"

export type { About, Control } from "./kit/types.ts"

/** The words for every figure: titles, descriptions, controls and the parts a lesson can point at. */
export const about: Record<string, About> = { data, line, pendulum, scales, uncertainty }
