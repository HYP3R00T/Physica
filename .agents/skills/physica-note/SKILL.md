---
name: physica-note
description: The rules for every Physica note, such as how much it explains, its shape, its voice and what each colour means. Use whenever writing a new note or changing an existing one in content/notes, including small edits, drawings, equations and figures.
metadata:
  version: "2.0.0"
---

# Physica note

Read this page before you write or change a note. It is for people and agents alike. The other pages are for when you need them:

- [Components](references/components.md): how to write each part, equations, drawings and live figures
- [Notation](references/notation.md): which letter means what
- [Sources](references/sources.md): what needs a source, and which ones to trust

"Write a note" in the root README has the smallest note there can be. Prose follows `physica-humanizer`.

Rules marked **trial** are proposals. Follow them, and say so when one makes a note worse. When Rajesh decides something, change the rule here, so that the next note has it.

## What a note is

- **One topic, one note.** Every topic of the roadmap gets its own, and never one for a whole unit. What belongs to another topic waits for that topic's note.
- **Enough to understand the topic from this note alone.** This is the test for every note, and the only one for when it is finished. A reader who has read the notes before it can explain the idea, say why it is true and use it on a new case, without looking anywhere else. If they can't, the note has failed to explain, and the fault is in the note.
- **Every step is there.** Show each step of a derivation or a calculation, with what changed and why it may be done. Name the rule you used. Some readers rely on having the exact steps, so never write only the first line and the result.
- **Not oversimplified.** Use proper wording and the proper terms, explained. Give the real reason, not a softer one that is only partly true. Make a hard idea clear by explaining it, not by leaving the hard part out.
- **Length is not a measure.** There is no number of words to reach or to stay under. Don't trim an explanation to make a note shorter, and don't add sentences that explain nothing. If it needs two questions at the top, it is doing two jobs. Leave out what belongs to another topic, and nothing this topic needs.
- **Practical first.** Early topics start from things a reader can do, see or hold. Advanced ones lean on the mathematics, because there is often nothing physical to show.
- **For a capable reader who is new to this.** Think of the higher school classes. Explain or link each idea at its first use, and use an idea only after the reader has met it.
- **Words carry it.** It is an ordinary page, read downward. It makes sense without its pictures, its margin or any AI.
- **One order, no levels.** The roadmap gives the order. Don't label who a note is for. A big topic can return later with stronger mathematics.

## A new note

1. **Topic.** Take the one Rajesh asked for, or the next one in the unit that has no note.
2. **Look around.** Read the notes before and after it, and search `content/notes` for how they write the same symbols. Look for drawings and hidden drafts you can use.
3. **Find out.** Search the web for the physics, where it stops being true, and what people get wrong. Work out every number yourself. See [sources](references/sources.md).
4. **Plan in a few lines.** The question, the wrong idea behind it, the sections, every step and reason a reader needs to get from what they know to the result, the pictures, and what belongs to other topics. Ask Rajesh first only if it needs a new live figure or the topic itself should change.
5. **Write the words**, then add the few pictures they need. Then read it as someone who knows only the notes before it, and fill in every step, reason and term that is missing. Take out only what is said twice or belongs to another topic.
6. **Check it**, as below. Then use `physica-review-note`, because you can't see the gaps in your own note.

## A change to a note

1. Read the whole note first, not only the part you change.
2. Change what was asked and keep the rest. Mention other faults instead of fixing them quietly.
3. If you change a number, a symbol or a heading, search for it. Drawings, the answer, other notes and links in the roadmap may use it too.
4. If the note breaks a rule here in the part you touch, put that part right.
5. Check it, as below. If the physics or a number changed, send that part to the physicist in `physica-review-note`.

## Its shape (trial)

1. **The question.** A real situation in a few lines, and what we'd like to know. No list of aims and no history.
2. **The idea**, once the reader wants it. Let them try or guess first where they can, and don't show anything that gives the answer away.
3. **The mathematics.** Say what a step is for, then do it. Don't jump over the algebra between two lines, and say which rule you used.
4. **What it means.** Read the result back in words and send it back to the real thing.
5. **Where it stops.** A case the reader can see where the idea fails.
6. **Check yourself.** One thing to work out somewhere new, with the working folded away.
7. **What comes next.** The question that the next note takes up. Before it there may be one question left open.

Leave out what has nothing to say. A short topic may need only half of these. The small labels above the sections tell the reader what each one does, so there is never a legend.

**A question left open** is one or two short sentences that make something the reader has just accepted look strange. The author's example: the unit of time is the second, but how do we know that one second has passed? One at most, and none if there isn't a good one. Record in `content/still-to-check.md` which later note takes it up.

## Colours

Colour always means something. Everything else is ink.

| Colour | What it means |
| --- | --- |
| Ink | All text, all mathematics, and most of every drawing |
| Red | A link, or what to follow in a drawing |
| Blue | The second thing to follow in a drawing, or a term the text is talking about |
| Plum | A second term, when blue is taken |

- Mathematics stays in ink and plain. Inline mathematics never gets a border or a background.
- **Trial:** a term can take one colour in its equation and in the sentence about it. Write `\blue{3x^2}` in the equation, and `$\blue{3x^2}$` or `<Term color="blue">the squared term</Term>` in the sentence.
  - Blue first, then plum. Red only when the term matches something red in the drawing beside it, because red also marks links.
  - Two colours at most in one equation, and the rest in ink.
  - The sentence still names the term, for readers who can't tell the colours apart.
  - Use it where a reader could lose track of a term, not in every equation.
- One quantity keeps one colour through a note, in drawings too, and has a label as well.
- The colours are in `src/styles/tokens.css`. Never write one of your own in a note or a drawing.

## Pictures

- Few, and each explains one thing. A still drawing is the usual choice.
- A live figure is right only when changing something teaches what a drawing can't. One in a note at most, and light on memory and processor.
- For an abstract topic draw the structure, a simple case or a graph of the result, or nothing.
- Draw to scale, or say what isn't. Say in a line what the picture leaves out.
- Describe in words what each one shows, for agents and for people who can't see it.

## What kind of thing it is

A law, a phenomenon, a model and a theory are different things. Name the kind of each main idea in the margin when it first appears, and the role of each equation to remember.

| Kind | Always say |
| --- | --- |
| Phenomenon | Where it can be seen |
| Quantity | Symbol, unit, how it is measured |
| Concept | Plain meaning, and the common mix-up |
| Law | Where it stops working |
| Principle | How far it reaches |
| Model | What was ignored, and when that fails |
| Theory | What it explains, and the evidence |
| Experiment | Setup, result, original source |

Theories don't grow up into laws. An equation isn't another kind: say whether it is a definition, a law, a principle, a result that follows from others, or an approximation with a condition.

## Links to other notes

Open with what the note truly builds on. Beyond that, link where it helps: the same system in another language (a pendulum with forces, then with energy), the same mathematics in different physics, or what a deeper theory becomes in ordinary conditions. Finish this sentence before you add one: "Follow this if you want to ___, because ___." If all you have is "it is related", leave it out.

## Voice

| Too childish | Too dense | Physica |
| --- | --- | --- |
| Imagine gravity is a friend who pulls everybody down the same way! | The equation of motion is mass-independent owing to the equivalence of inertial and gravitational mass. | Double the mass and you double the pull, but you also double how hard it is to accelerate. The two effects cancel. |

- Simplify the wording, not the physics. If you leave something out, say so.
- Give the whole reason, in the place where the reader needs it. Leave some thinking to the reader, in the question and the check, but not in the steps or the explanation.
- Use the proper term as soon as the idea is clear, and keep using it.
- Say an equation in words the first time it appears, and name an assumption when you make it.
- Test an explanation on a nearby case. If the same reasoning would also "prove" something false, it is missing a condition.
- Never write "clearly", "obviously" or "it is easy to show". No cheering and no exclamation marks.
- Use examples that make sense in any country.

## Before you call it done

1. `pnpm note <name>` names the first mistake, or prints the note as plain text. Read that text: it should make sense without the pictures. Go through it line by line and ask how the reader gets from each line to the next, and how they know that each claim is true.
2. `pnpm build` checks names used twice and topics with two notes. After changing a drawing or a figure, also run `pnpm test` and `pnpm typecheck`.
3. Take a snapshot of the page in a browser, on the site that is running at `http://localhost:4321/notes/<name>`, wide and at phone width, and look at it. If nothing is running there, start it with `mise run dev`. Press every control. A build that passes doesn't show that a page looks right.
4. Put doubts, the wrong idea behind the note, and what a person must still check under its name in `content/still-to-check.md`.

None of this can catch wrong physics. Leave out `reviewed: true`, which only a person who has checked the physics may write. Until then the page says that it is a draft. Rajesh decides when a note is ready.
