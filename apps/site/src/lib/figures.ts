import { about } from "@physica/figures/about"
import { scenes } from "@physica/figures/scenes"

/** The words for a view and for its other side, in the form that `@physica/figures/lesson` reads from the page. */
export const wordsFor = (figure: string, view: string) => {
  const names = [view, scenes[figure].views[view].other].filter((name) => name !== undefined)
  return JSON.stringify(Object.fromEntries(names.map((name) => [name, about[figure].views[name]])))
}
