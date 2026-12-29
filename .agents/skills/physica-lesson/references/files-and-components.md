# Files and components

This describes `dev` on 29 December 2026. "Notes" in the root README lists every component with an example, and `noteSchema` in `packages/content/src/schemas.ts` lists every field. When they and this page disagree, follow them and correct this page.

Copy the shape of the six notes in `content/notes/physical-quantities-and-measurement`, not their physics: they are still drafts.

## Where a lesson lives

`content/notes/<roadmap unit>/<name>.mdx`

- The folder is the file name of a unit in `content/roadmap`.
- The name is the permanent address, `/notes/<name>`. It must be unique across all lessons. Choose it once, in plain words, and use it for `.agents/work/<name>/` too.

The website calls every such page a note. These skills say "lesson" for a note that teaches its topic from the start.

## The top of the file

An unknown field stops the build, so don't invent any.

| Field | What goes in it |
| --- | --- |
| `title`, `description`, `created` | Always needed. The title is the reader's question |
| `topics` | Which topics of the unit it covers, by the names in their addresses. Usually one, and no other note may have it |
| `parts` | Which points under those topics it has a heading about, each with that heading's name in the address. Leave out a point that it only mentions |
| `tags` | More words that search should find it by |
| `authors` | File names from `content/authors` |
| `updated` | The date of a later change to the lesson |
| `state` | `draft`, which the page shows. Only a person who has checked the physics changes it to `reviewed` |
| `form` | `quantity`, `law`, `derivation` or `method`. The page shows it at the top, with the sections to expect |
| `figure` | The main figure, which stays beside the text |
| `needs` | What the lesson truly uses. A lesson's name, or plain words while there is no such lesson |
| `follows` | The one lesson before it on the path. It must exist, so leave the field out until it does |
| `leadsTo` | Where the path goes next. Names or plain words, as for `needs` |
| `sources` | `id`, `by`, `title`, `url`, and in `supports` the claim it backs |
| `check` | One `question` and its `answer`. The page doesn't show it; the studio asks it |
| `leftOpen` | Private. Which later lesson takes up the open question |
| `notes` | Private list: the wrong idea behind the lesson, doubts, and what a person must still check |

A draft has a public page once it is built. `hide: true` keeps one off the website, so use it for a draft that would mislead a reader.

Symbols have no field. Explain them in the text.

## The text

Components need no import. `Definition`, `Callout` and `Video` are there too, for notes that are mostly text.

- **A beat is one or more `<Step>`s.** Each names the view its figure turns to, and in `mark` what kind of section it is: `question`, `try`, `happens`, `maths`, `move`, `limit` or `check`. Use the ones the topic needs, in the order it needs them. Add `kind` when the kind of physics changes. `formula` is allowed there too, but the text must still say what sort of equation it is.
- **A guess** shows the same contents whichever answer is picked. Use them to send the reader to the figure. Put what the guess reveals in the next `<Step>`, which may use the same view, and answer the reason behind each choice there.
- **`<Answer>`** folds away the working of an exercise.
- **`<LeftOpen>`** appears once at most and has no answer after it.
- **`<Cite source="id" />`** sits at the claim.
- **`<Check>`** asks one question at the end. `right` counts from 1, and `why` answers every choice, the wrong ones too.
- **`<Task>`** asks the reader to do something with the figure, and ticks itself when it is done.
- **`<Say>`** prints a whole sentence that the figure keeps up to date. In an equation, `\live{name}` does that for a number. Make sure that the rounded numbers on the page still add up.
- **`<Part>`, `<Control>`, `<Value>`, `<Say>` and `<Task>`** belong to the figure of the step they are in. Their names come from that figure's `about.ts`.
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

A figure is a folder in `packages/figures/src`. Look there first: a new view of a figure that exists is less work than a new figure.

- `about.ts` holds its words: views, controls, readouts, parts and tasks.
- Let one thing stay on screen for the whole note and change with each view, as the red line does in `units`. `kit/morph.ts` turns one line into another.
- `scene.ts` draws it. Keep the physics in a file of its own, as `pendulum/physics.ts` does, so that it can be tested in `packages/figures/test`.
- Register it in `about.ts`, `scenes.ts` and `lesson.ts` beside the folders.

A view's description is what agents and people who can't see it get, and it comes before the text of its step. Say what is drawn and what can be changed. Never say what the lesson is about to ask.

A lesson can't name a figure or view that isn't built. While one is missing, describe it in `plan.md` and tell the author. Build it only if that is part of what they asked for.

## Checks

From the repository root:

1. `pnpm note <name>` takes about a second. It names the first mistake, or prints the lesson as agents get it, without the private fields. Read that text: it should make sense without the pictures.
2. `pnpm build` also checks `topics`, `follows`, names used twice, and that no page or script is over 30 KB compressed.
3. After changing a figure, `pnpm test` and `pnpm typecheck`.
4. `mise run dev`, then look at `http://localhost:4321/notes/<name>`, at phone width too. Press every control.

None of these can catch wrong physics.
