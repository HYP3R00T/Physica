# Physica

Physica is a place to study physics. This repository holds its content and the website that shows it.

| Folder | What it holds |
| --- | --- |
| `content` | Notes, posts, the roadmap and authors. No code |
| `packages/content` | What each kind of content is, how it is checked and ordered, and how its Markdown is rendered |
| `packages/figures` | The live figures in notes, drawn on a canvas with a small kit of our own, and the line on the home page |
| `packages/theme` | The design of every page: colours, type, spacing and the pieces pages are made of |
| `apps/site` | The Astro website |

## Commands

Run these from the top of the repository, after `pnpm install`.

- `mise run dev` starts the website at <http://localhost:4321> and updates it as files change.
- `mise run preview` builds the website and shows the finished result.
- `mise run note <name>` checks one note in about a second and prints it as plain text.
- `mise run check` checks style, types and tests.

Without mise, use `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm note <name>`, `pnpm lint`, `pnpm typecheck` and `pnpm test`.

## Notes

A note is what there is to read about one topic of the roadmap. It is one MDX file at `content/notes/<roadmap unit>/<name>.mdx`, and its file name is its permanent address, `/notes/<name>`. The top of the file holds the title, the `topics` of that unit it covers (by the names in their addresses, usually one), what it needs, where it leads, its sources and a check question; `noteSchema` in `packages/content/src/schemas.ts` lists every field. `state: draft` shows that nobody has checked it, and `hide: true` keeps it off the website.

On the page of a unit, every topic opens to show its points, and one with a note has "Read" beside it. A topic has one note at most. `parts` says which of the points under its topics a note has a heading about, and those points lead there.

A note is a page to read from top to bottom, and its words carry it. Small drawings and remarks stand in the margin, beside the text on a wide screen and in line with it on a phone. The six under `physical-quantities-and-measurement` show how. `needs` and `buildsOn` make the line at the top that says what the note starts from, and `<Next>` ends it with the question the following note takes up. When a page moves, add its old address to `redirects` in `apps/site/astro.config.mjs`.

These components need no import, and a mistake in one stops the build with a reason:

| Component | What it does |
| --- | --- |
| `<Label is="question" />` | Above a section, says what it does for the reader: `question`, `try`, `happens`, `idea`, `maths`, `means`, `limit` or `check`. Use only those a note needs |
| `<Aside kind="law" name="Hooke's law">` | A remark in the margin beside the next paragraph. With `kind` and `name` it introduces an idea and says what kind of thing it is: `phenomenon`, `quantity`, `concept`, `law`, `principle`, `model`, `theory` or `experiment`. `drawing="ledge"` puts a small drawing on top |
| `<Drawing name="fall-times">` | A still drawing in the text, with its caption inside |
| `<Key role="law" says="…">` | An equation to remember. `role` says what it is: `definition`, `law`, `principle`, `result` or `approximation`, and `says` gives the reason in a few words |
| `<Figure name="data" view="fit">` | A live figure, with what the reader can change inside it. One in a note at most |
| `<Control name="slope" />` | A slider, a choice or a button that changes the figure |
| `<Say name="squares" />`, `<Value name="slope" />` | A sentence or a number from the figure, kept up to date |
| `<Part name="line">the line</Part>` | Words that light up a part of the figure |
| `<Task name="loop">Draw a loop</Task>` | Something to do with the figure, ticked once it is done |
| `<Answer>` | An answer the reader opens after trying |
| `<Check question="…" options={["…", "…"]} right="2" why={["…", "…"]} />` | A question with one right answer, and what to say to each choice |
| `<Guess question="…" options={["…", "…"]}>` | Asks first. What is inside shows after the reader picks |
| `<LeftOpen>` | A question left unanswered on purpose, at most one per note. `leftOpen` at the top says which note takes it up |
| `<Next>` | The last lines, which lead to the next note |
| `<Cite source="nasa-moon" />` | A numbered link to one of the sources at the top |
| `<Definition title="Unit vector">` | A definition, set apart from the text |
| `<Callout title="Check the units">` | A remark in the text. `color="red"` makes it a warning |
| `<Video id="…" title="…" />` | A YouTube video |

A rare note may need one figure that stays in view and changes with the text. It names the figure in `figure` at the top and is divided into `<Step view="graph" mark="try">`, as `oscillations/pendulum-period.mdx` is.

Equations are LaTeX, and become MathML when the site is built. `\live{period}` in one is a number from the figure, kept up to date. `packages/content/src/markdown/math-macros.mjs` adds the usual physics commands, and `math-units.mjs` beside it those for numbers and units. An equation that can't be read stops the build and names its line. `.agents/skills/physica-lesson/references/files-and-components.md` lists what authors can write.

A still drawing is a few lines of SVG in `packages/figures/src/drawings`, with the description that agents and screen readers get. It costs a reader nothing to load, so it is the usual choice. Compute every point that stands for a number.

A live figure is a folder in `packages/figures/src`: `scene.ts` draws it and `about.ts` holds its words and its description. A flat figure draws lines, arrows, graphs and words on a `Sheet` (`kit/sheet.ts`), as `data` does. A figure in space uses the kit that `pendulum` uses. Add it to `about.ts`, `scenes.ts` and `lesson.ts` beside those folders. A figure's code is loaded only when a reader comes near it.

The build also writes each note as plain Markdown at `/notes/<name>.md`, and packs it for the Physica studio in `/studio`: `notes.json` lists every note with a version, and `<name>.json` holds its page, its text and the files it needs. A page or a script that grows past 30 KB compressed stops the build.

## Design

Every page draws on `packages/theme`, so a change there shows everywhere:

- `tokens.css` names every colour, typeface, text size and shared measure. Change one here to change it on the whole website.
- `parts.css` holds the pieces pages are made of, such as the header, lists and figures.
- `prose.css` styles written text in notes, articles and the roadmap, and `note.css`, `lesson.css` and `roadmap.css` add what only those pages have.

The look is one light page in ink: one typeface (Literata), no boxes, and colour only where it means something, as each physics subject keeps one colour everywhere. A test fails when any other stylesheet or component uses a colour, a typeface or a text size of its own.

## Roadmap

A unit is one MDX file at `content/roadmap/<domain>/<subject>/<unit>.mdx`, and its page is `/roadmap/<subject>/<unit>`. A subject's `index.mdx` introduces it at `/roadmap/<subject>`; `hide: true` there keeps the subject and its units off the website. The order of study is worked out from `dependencies` and `follows` in `packages/content/src/roadmap/study.ts`: it stays with a subject for as long as it can, and mathematics comes in portions before the physics that needs it. `strands.ts` beside it works out the lines that `/roadmap` draws for the subjects and `/roadmap/units` for the units. `everyday.ts` beside it lists everyday words that search should understand.

## Other content

Articles remain in `content/posts`. Draft articles are excluded from public routes and search.
