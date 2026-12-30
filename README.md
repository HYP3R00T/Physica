# Physica

Physica is a place to study physics. This repository holds its content and the website that shows it.

| Folder | What it holds |
| --- | --- |
| `content` | Everything written: notes, articles, the roadmap and authors. No code |
| `src/pages`, `src/layouts` | The pages of the website |
| `src/components` | What pages are made of. `note` holds everything a note can use |
| `src/figures` | The live figures and still drawings in notes, and the line on the home page |
| `src/markdown` | How Markdown and equations become a page |
| `src/roadmap` | How the roadmap is read and put in order |
| `src/styles` | The design of every page |
| `public` | Files served as they are |
| `test`, `scripts` | Tests, and small commands |

## Commands

Run these from the top of the repository, after `pnpm install`.

- `mise run dev` starts the website at <http://localhost:4321> and updates it as files change.
- `mise run preview` builds the website and shows the finished result.
- `mise run note <name>` checks one note in about a second and prints it as plain text.
- `mise run check` checks style, types and tests.

Without mise, use `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm note <name>`, `pnpm lint`, `pnpm typecheck` and `pnpm test`.

## Write a note

1. Pick a topic on the roadmap, such as "Motion graphs" in the unit "Oscillations".
2. Make a file named after it, in the folder of its unit: `content/notes/oscillations/motion-graphs.mdx`. The page will be `/notes/motion-graphs`, so choose the name once.
3. Copy this into it and write.

```mdx
---
title: Motion graphs
description: One swing drawn three times, as position, velocity and acceleration.
---

Pull a weight on a spring down and let go. After a time $t$ it stands at

$$
x = A\cos\omega t
$$

## Where it is fastest

It is fastest in the middle, where $x = 0$. A **turning point** is where it stops for an instant.[^book]

[^book]: Name of the author, [Title of the book](https://example.org). What it backs up.
```

Run `mise run dev` to see it as you write, and `mise run note motion-graphs` to check it. A mistake is named with its line. That is all: the note is on its unit's page of the roadmap, in the list of notes and in search.

- What keeps notes alike, such as their size, their voice and what each colour means, is on one page: [the note skill](.agents/skills/physica-note/SKILL.md). Read it before you write or change a note.
- The top needs a title and a description, nothing else. Everything after it is ordinary Markdown with LaTeX.
- A source is a Markdown footnote. Write `[^name]` where you use it and `[^name]: …` at the end. The page numbers them and lists them under "Sources".
- Every note says on its page that it is a first draft. Once somebody has checked its physics, write `reviewed: true` at the top.
- Write down doubts in `content/still-to-check.md`, which readers don't see.
- Link to another note as `[Dimensions](/notes/dimensions)`.

A few notes need one more line at the top:

| Line | When |
| --- | --- |
| `hide: true` | Keep it off the website for now |
| `topics: [motion-graphs, linear-restoring-force]` | The file isn't named after its topic, or covers more than one |
| `authors: [prashant]` | Someone other than Rajesh wrote it |
| `figure: pendulum` | One figure stays in view while the text goes by |

On the page of a unit, a topic with a note has "Read" beside it. A topic has one note at most. To lead a single point of the roadmap to a section, make it a link in the unit's file: `[Base dimensions](/notes/dimensions#what-a-dimension-is)`. When a page moves, add its old address to `redirects` in `astro.config.ts`.

## What a note can use

Words carry a note, and all of this is optional. Small drawings and remarks stand in the margin, beside the text on a wide screen and in line with it on a phone. The notes in `content/notes/physical-quantities-and-measurement` show how.

These components need no import, and a mistake in one stops the build with a reason. Each is a file in `src/components/note`, and `list.ts` there says what it takes:

| Component | What it does |
| --- | --- |
| `<BuildsOn>` | The first line: which notes this one starts from, with links to them |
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
| `<LeftOpen>` | A question left unanswered on purpose, at most one per note. |
| `<Next>` | The last lines, which lead to the next note |
| `<Definition title="Unit vector">` | A definition, set apart from the text |
| `<Callout title="Check the units">` | A remark in the text. `color="red"` makes it a warning |
| `<Video id="…" title="…" />` | A YouTube video |

A rare note may need one figure that stays in view and changes with the text. It names the figure in `figure` at the top and is divided into `<Step view="graph" mark="try">`, as `oscillations/pendulum-period.mdx` is.

Equations are LaTeX, and become MathML when the site is built. `\live{period}` in one is a number from the figure, kept up to date. `\blue{3x^2}`, `\plum{2x}` and `\red{d}` give a term a colour, and `<Term color="blue">` gives it to the words about that term. `src/markdown/math-macros.mjs` adds the usual physics commands, and `math-units.mjs` beside it those for numbers and units. An equation that can't be read stops the build and names its line. `.agents/skills/physica-note/references/components.md` lists what authors can write.

A still drawing is a few lines of SVG in `src/figures/drawings`, with the description that agents and screen readers get. It costs a reader nothing to load, so it is the usual choice. Compute every point that stands for a number.

A live figure is a folder in `src/figures`: `scene.ts` draws it and `about.ts` holds its words and its description. A flat figure draws lines, arrows, graphs and words on a `Sheet` (`kit/sheet.ts`), as `data` does. A figure in space uses the kit that `pendulum` uses. Add it to `about.ts`, `scenes.ts` and `lesson.ts` beside those folders. A figure's code is loaded only when a reader comes near it.

The build also writes each note as plain Markdown at `/notes/<name>.md`.

## Design

Every page draws on `src/styles`, so a change there shows everywhere:

- `tokens.css` names every colour, typeface, text size and shared measure. Change one here to change it on the whole website.
- `parts.css` holds the pieces pages are made of, such as the header, lists and figures.
- `prose.css` styles written text in notes, articles and the roadmap, and `note.css`, `lesson.css` and `roadmap.css` add what only those pages have.

The look is one light page in ink: one typeface (Literata), no boxes, and colour only where it means something, as each physics subject keeps one colour everywhere. A test fails when any other stylesheet or component uses a colour, a typeface or a text size of its own.

## Roadmap

A unit is one MDX file at `content/roadmap/<domain>/<subject>/<unit>.mdx`, and its page is `/roadmap/<subject>/<unit>`. A subject's `index.mdx` introduces it at `/roadmap/<subject>`; `hide: true` there keeps the subject and its units off the website. The order of study is worked out from `dependencies` and `follows` in `src/roadmap/study.ts`: it stays with a subject for as long as it can, and mathematics comes in portions before the physics that needs it. `strands.ts` beside it works out the lines that `/roadmap` draws for the subjects and `/roadmap/units` for the units. `everyday.ts` beside it lists everyday words that search should understand.

## Other content

Articles remain in `content/posts`. Draft articles are excluded from public routes and search.
