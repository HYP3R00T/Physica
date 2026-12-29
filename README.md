# Physica

Physica is a place to study physics. This repository holds its content and the website that shows it.

| Folder | What it holds |
| --- | --- |
| `content` | Lessons, notes, posts, the roadmap and authors. No code |
| `packages/content` | What each kind of content is, how it is checked and ordered, and how its Markdown is rendered |
| `packages/figures` | The live figures in lessons, drawn on a canvas with a small kit of our own, and the line on the home page |
| `packages/theme` | The design of every page: colours, type, spacing and the pieces pages are made of |
| `apps/site` | The Astro website |

## Commands

Run these from the top of the repository, after `pnpm install`.

- `mise run dev` starts the website at <http://localhost:4321> and updates it as files change.
- `mise run preview` builds the website and shows the finished result.
- `mise run lesson <name>` checks one lesson in about a second and prints it as plain text.
- `mise run check` checks style, types and tests.

Without mise, use `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm lesson <name>`, `pnpm lint`, `pnpm typecheck` and `pnpm test`.

## Lessons

A lesson is one MDX file at `content/lessons/<roadmap unit>/<name>.mdx`. Its file name is its permanent address, `/lessons/<name>`. Start from `oscillations/pendulum-period.mdx`. The top of the file holds the title, what the lesson needs, where it leads, its sources and a check question; `lessonSchema` in `packages/content/src/schemas.ts` lists every field.

These components need no import, and a mistake in one stops the build with a reason:

| Component | What it does |
| --- | --- |
| `<Step view="graph" kind="quantity">` | One screen of text. The main figure, named by `figure` at the top of the file, turns to this view |
| `<Figure name="pendulum" view="graph">` | One more figure, inside the text |
| `<Part name="bob">the weight</Part>` | Words that light up a part of the figure |
| `<Control name="length" />` | A slider or a choice that changes the figure |
| `<Value name="period" />` | A number from the figure, kept up to date |
| `<Guess question="…" options={["…", "…"]}>` | Asks first. What is inside shows after the reader picks |
| `<Answer>` | An answer the reader opens after trying |
| `<LeftOpen>` | A question left unanswered on purpose, at most one per lesson. `leftOpen` at the top notes which lesson takes it up |
| `<Cite source="nasa-moon" />` | A numbered link to one of the sources at the top |

A figure is a folder in `packages/figures/src`: `scene.ts` draws it and `about.ts` holds its words, including the description that agents and screen readers get. Add it to `about.ts`, `scenes.ts` and `lesson.ts` beside those folders. A figure's code is loaded only when a reader comes near it.

The build also writes each lesson as plain Markdown at `/lessons/<name>.md`, and packs it for the Physica studio in `/studio`: `lessons.json` lists every lesson with a version, and `<name>.json` holds its page, its text and the files it needs. A page or a script that grows past 30 KB compressed stops the build.

## Design

Every page draws on `packages/theme`, so a change there shows everywhere:

- `tokens.css` names every colour, typeface, text size and shared measure. Change one here to change it on the whole website.
- `parts.css` holds the pieces pages are made of, such as the header, lists and figures.
- `prose.css` styles written text in lessons, notes, articles and the roadmap, and `lesson.css` and `roadmap.css` add what only those pages have.

The look is one light page in ink: one typeface (Literata), no boxes, and colour only where it means something, as each physics subject keeps one colour everywhere. A test fails when any other stylesheet or component uses a colour, a typeface or a text size of its own.

## Roadmap

A unit is one MDX file at `content/roadmap/<domain>/<subject>/<unit>.mdx`, and its page is `/roadmap/<subject>/<unit>`. A subject's `index.mdx` introduces it at `/roadmap/<subject>`; `hide: true` there keeps the subject and its units off the website. The order of study is worked out from `dependencies` and `follows` in `packages/content/src/roadmap/study.ts`: it stays with a subject for as long as it can, and mathematics comes in portions before the physics that needs it. `strands.ts` beside it works out the lines that `/roadmap` draws for the subjects and `/roadmap/units` for the units. `everyday.ts` beside it lists everyday words that search should understand.

## Other content

Articles remain in `content/posts`. Draft articles are excluded from public routes and search.

Add learning modules under `content/notes/<module>/index.mdx`, with ordered notes alongside them (for example, `010-vectors.mdx`). Every entry needs a `title` in its frontmatter. Optional fields are `description`, `tags`, `related`, `created`, `updated`, and `draft`. The `related` field on modules contains other module slugs.

A module is available at `/<module>` and its notes use the filename without the numeric prefix, such as `/vectors`. Note slugs must be unique across modules. Published modules, notes, and blog posts populate the full-text search index automatically. The physical quantities and measurement module accompanies the first classical mechanics roadmap segment.
