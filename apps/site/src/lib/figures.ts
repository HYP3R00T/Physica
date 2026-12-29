import { about } from "@physica/figures/about"
import { scenes } from "@physica/figures/scenes"
import { opened } from "@physica/figures/still"

/** The words for a view and for its other side, in the form that `@physica/figures/lesson` reads from the page. */
export const wordsFor = (figure: string, view: string) => {
  const scene = scenes[figure]
  const names = [view, "flat" in scene ? undefined : scene.views[view].other].filter((name) => name !== undefined)
  return JSON.stringify(Object.fromEntries(names.map((name) => [name, about[figure].views[name]])))
}

/** A number of the figure as it is when a view opens. */
export const numberOf = (figure: string, view: string, name: string) => {
  const scene = scenes[figure]
  if (!("flat" in scene)) return scene.readouts?.[name]?.({ ...scene.values, ...scene.views[view].set })
  const state = opened(scene, view)
  return scene.readouts?.[name]?.(state.values, state.memory, state)
}

/** Put the figure's numbers into the equations of a step, which are rendered before anyone knows which figure they are about. */
export const fillValues = (html: string, figure: string, view: string) =>
  html.replace(/(<mn data-value="([\w-]+)">)0(?=<\/mn>)/g, (_, start, name) => start + numberOf(figure, view, name))
