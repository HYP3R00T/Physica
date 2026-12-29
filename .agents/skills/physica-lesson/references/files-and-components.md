# Files and components

This describes `dev` on 29 December 2026. "Notes" in the root README lists every component with an example, and `noteSchema` in `packages/content/src/schemas.ts` lists every field. When they and this page disagree, follow them and correct this page.

Copy the way of writing of the six notes in `content/notes/physical-quantities-and-measurement`, not their physics: they are still drafts.

## Where a lesson lives

`content/notes/<roadmap unit>/<name>.mdx`

- The folder is the file name of a unit in `content/roadmap`.
- The name is the permanent address, `/notes/<name>`. It must be unique across all lessons. Choose it once, in plain words, and use it for `.agents/work/<name>/` too.

The website calls every such page a note. These skills say "lesson" for a note that teaches its topic from the start.

## The top of the file

An unknown field stops the build, so don't invent any.

| Field | What goes in it |
| --- | --- |
| `title`, `description`, `created` | Always needed. The title is the name of the topic. The description says in a sentence or two what the reader will be able to do or see |
| `topics` | Which topics of the unit it covers, by the names in their addresses. Usually one, and no other note may have it |
| `parts` | Which points under those topics it has a heading about, each with that heading's name in the address. Leave out a point that it only mentions |
| `tags` | More words that search should find it by |
| `authors` | File names from `content/authors` |
| `updated` | The date of a later change to the lesson |
| `state` | `draft`, which the page shows. Only a person who has checked the physics changes it to `reviewed` |
| `figure` | Leave it out. Only a rare note with one figure that stays in view has it |
| `needs` | What the lesson truly uses. A lesson's name, or plain words while there is no such lesson |
| `buildsOn` | One or two sentences after those names: "There we …. Here we ask …." |
| `follows` | The one lesson before it on the path. It must exist, so leave the field out until it does |
| `leadsTo` | Where the path goes next. Names or plain words, as for `needs` |
| `sources` | `id`, `by`, `title`, `url`, and in `supports` the claim it backs |
| `check` | One `question` and its `answer`. The page doesn't show it; the studio asks it |
| `leftOpen` | Private. Which later lesson takes up the open question |
| `notes` | Private list: the wrong idea behind the lesson, doubts, and what a person must still check |

A draft has a public page once it is built. `hide: true` keeps one off the website, so use it for a draft that would mislead a reader.

Symbols have no field. Explain them in the text.

## The text

Components need no import. `Definition`, `Callout` and `Video` are there too.

- **`<Label is="…" />`** stands above a section: `question`, `try`, `happens`, `idea`, `maths`, `means`, `limit` or `check`. Use those the topic needs, in the order it needs them, and repeat one where the note comes back to it. A `##` heading usually follows. The page has no list of what the labels mean, because the words say it.
- **`<Aside>`** stands in the margin beside the paragraph after it. The first time a main idea appears, name it and its kind: `<Aside kind="concept" name="Dimension">`. Two or three short lines. A note reads well without its margin.
- **`<Key role="…" says="…">`** holds an equation to remember. Two or three in a note, or the word loses its meaning.
- **A long derivation** is a row of `###` headings, "1. List what could matter", each saying what that step tries to do. Put the reason for a line beside it with `&& \text{…}`.
- **`<Drawing name="…">`** is a still drawing, with its caption inside. **`<Figure name="…" view="…">`** is a live one. It needs a blank line around everything inside it.
- **`<Control>`, `<Value>`, `<Say>`, `<Task>` and `<Part>`** belong to the figure they are in. Their names come from its `about.ts`. In an equation there, `\live{name}` prints a number that the figure keeps up to date.
- **`<Answer>`** folds away the working of an exercise. `<Check>` and `<Guess>` offer choices; use them only when the wrong choices teach something.
- **`<LeftOpen>`** appears once at most and has no answer after it.
- **`<Next>`** comes last: what this note can't answer, and a link to the note that does.
- **`<Cite source="id" />`** sits at the claim.
- Links between lessons go in `needs`, `follows` and `leadsTo`. An echo, a crossing or a limit is an ordinary sentence with a link to `/notes/<name>`.
- Equations are LaTeX, written as under Equations below.
- Start at `##`. The page prints the title.
- MDX reads `{` and `<` as code outside equations. Write "less than" or put it in an equation.

## Equations

Write ordinary LaTeX, with `$...$` in a line and `$$` on lines of their own. A mistake stops `pnpm note` and the build, and names the line and the reason. The AMS environments work: `align`, `gather`, `multline`, `split`, `cases` and the matrices.

- **Numbers.** `\label{name}` gives an equation a number, and `\eqref{name}` or `\ref{name}` in the text links to it. Every row of `align` and `gather` has a number unless it ends in `\notag`. `\tag{A}` shows A instead. `\begin{subequations}` around an `align` numbers its rows 2a, 2b. An equation nobody refers to needs no label.
- **Units**, as in siunitx: `\qty{9.8}{\metre\per\second\squared}` or `\qty{9.8}{m/s^2}`, `\unit{\joule}`, `\num{6.02e23}`, `\ang{30}`, `\qtyrange{1}{5}{\metre}`.
- **Vectors and operators:** `\vb{F}`, or `\vb*{F}` for slanted, `\vu{n}` for a unit vector, `\va{F}` for an arrow, `\grad`, `\div`, `\curl`, `\laplacian`. The sign ÷ is `\divisionsymbol`.
- **Calculus:** `\dd{x}` after an integral, `\dv{x}{t}`, `\dv[2]{x}{t}`, `\pdv{u}{x}`, `\pdv[2,1]{f}{x,y}`, `\fdv{S}{q}`.
- **Quantum mechanics and relativity:** `\ket{\psi}`, `\bra{\phi}`, `\braket{\phi}{\psi}`, `\ketbra{a}{b}`, `\ev{A}`, `\mel{a}{H}{b}`, `\comm{x}{p}`, `\acomm{a}{b}`, `\tensor{T}{^\mu_\nu}`, `\slashed{p}`.
- **Others:** `\abs{x}`, `\norm{v}`, `\order{x^2}`, `\Tr`, `\sinc`, `\sgn`. Every one is in `packages/content/src/markdown/math-macros.mjs`. Add a command there when several notes need it, never in a note.
- The `title` of a `<Callout>` or `<Definition>`, and the question and answers of a `<Guess>`, take `$...$` too. In `options`, double each backslash: `options={["$\\frac12$", "$2$"]}`. The title and description of a note take none. A heading can hold one.
- Inside `\text`, an equation is `\(...\)`.
- Write money as `\$5`. In a table, write `\lvert x \rvert` and not `|x|`.

## Figures

Start with a still drawing. They are in `packages/figures/src/drawings`, one file per note, and `ink.ts` there has the pieces: `path`, `dot`, `arrow`, `word`, `box` and `panel`.

- Compute every point that stands for a number, from the same numbers the text uses.
- A small drawing for the margin is 270 wide. One for the text is 660 wide. A `wide` one is a pair of panels, each 430 wide, which stand one above the other on a phone.
- Words must not touch each other or a line. Phones show them larger, so leave room, and look at both.
- Red and blue mark what the text talks about. Everything else is ink.

A live figure is right only when changing something teaches what a drawing can't, and one in a note is the most. It is a folder in `packages/figures/src`. Look there first: a new view of a figure that exists is less work than a new figure.

- `about.ts` holds its words: views, controls, readouts, parts and tasks.
- `scene.ts` draws it. Keep the physics in a file of its own, as `pendulum/physics.ts` does, so that it can be tested in `packages/figures/test`.
- Register it in `about.ts`, `scenes.ts` and `lesson.ts` beside the folders.

A description is what agents and people who can't see the picture get. Say what is drawn and what can be changed. Never say what the lesson is about to ask.

A lesson can't name a figure or drawing that isn't built. A drawing you can add yourself. While a live figure is missing, describe it in `plan.md` and tell the author. Build it only if that is part of what they asked for.

## Checks

From the repository root:

1. `pnpm note <name>` takes about a second. It names the first mistake, or prints the lesson as agents get it, without the private fields. Read that text: it should make sense without the pictures.
2. `pnpm build` also checks `topics`, `follows`, names used twice, and that no page or script is over 30 KB compressed.
3. After changing a figure, `pnpm test` and `pnpm typecheck`.
4. `mise run dev`, then look at `http://localhost:4321/notes/<name>`, at phone width too. Press every control.

None of these can catch wrong physics.
