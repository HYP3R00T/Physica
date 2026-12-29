// Words that a component is given rather than holds, such as the answers of a <Guess>, with $…$ for an equation.
import { toHtml } from "hast-util-to-html"
import { renderMath } from "./math-render.mjs"

/** The words and the equations in turn: every second part is LaTeX. Money has a space or a digit beside its sign. */
export const splitWords = (value: string): string[] =>
  value
    .split(/(?<!\\)\$(?=\S)((?:[^$\\]|\\.)+)(?<=\S)\$(?!\d)/)
    .map((part: string, at: number) => (at % 2 ? part : part.replaceAll("\\$", "$")))

/** As HTML, safe to put in a page. */
export const wordsToHtml = (value: string): string =>
  splitWords(value)
    .map((part: string, at: number) => toHtml(at % 2 ? renderMath(part) : { type: "text", value: part }))
    .join("")

/** For a label that a screen reader speaks, which can't hold an equation. */
export const wordsToText = (value: string): string => splitWords(value).join("")
