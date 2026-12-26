---
name: physica-plan-lesson
description: Plan a Physica lesson before writing it, covering its question, guess, beats, pictures and links. Use when shaping a new lesson, restructuring one, or turning research into an outline.
---

# Physica plan lesson

Settle what the lesson does while changing it is still cheap. Keep it to about two pages: short lines, not paragraphs.

Read the [lesson guide](../physica-lesson/references/lesson-guide.md), [notation](../physica-lesson/references/notation.md) and the lesson's `evidence.md`. Read the lessons just before and after it on the path, if they exist. Look in `packages/figures/src` for figures you could use again.

## Think it through

1. **One question.** Write it as the reader would ask it. If you need "and", you may have two lessons.
2. **The reader.** List what they already have, as specific ideas. Don't write "basic mechanics". List school mathematics too, such as reading a point on a graph, even though no lesson teaches it.
3. **The wrong idea.** Choose the belief the opening guess brings out. Someone confident should often get it wrong.
4. **The turn.** Name the moment the reader sees it differently, and build towards that.
5. **The beats.** Give each a question, the visible change that answers it, what the reader now knows, and the question it raises. Bring in the equation when the reader already wants it.
6. **The bridge.** Say how the real thing becomes the graph and the equation, and what sends the reader back down.
7. **The edge.** Say where the idea fails, with a case they can see.
8. **The links.** Choose the few that pass the test in the guide.
9. **Left open.** Write the question, or write "none".

If a figure is hard to describe in one sentence, the beat isn't clear yet. Consider a still drawing before an interactive one.

## Write it down

`.agents/work/<name>/plan.md`. The names in brackets are the lesson's fields, described in [files and components](../physica-lesson/references/files-and-components.md):

```markdown
# <The question>

- File: content/lessons/<roadmap unit>/<name>.mdx
- Shape: discovery, method or unsettled question
- Needs (`needs`): <ideas and mathematics, each one the lesson really uses>
- Follows (`follows`): <the lesson before it on the path, and whether it exists>
- Wrong idea (`notes`): <belief, and how we know people hold it>
- Check (`check`): <one question that shows whether the main idea landed, and its answer>
- Symbols: <symbol, meaning, unit>

## Opening
Scene, question, the choices, and why someone would pick each.

## Beats
| Question | Guess, if any | What changes in the picture | What the reader learns | What pulls them on |
Mark the turn. The last beat pulls nowhere: the close answers it.
Then list the figures: which exist, which need a new view and which are new.
Then the numbers every figure shares, so that all views agree.

## The bridge
How the real thing becomes the graph and the equation, and what sends the reader back.

## Close
Back to the guess, one thing to try, the limit.

## Links
Kind, target, and "Follow this if you want to ___, because ___." Mark those for `leadsTo`.

## Left open
The question, and privately where it is taken up (`leftOpen`).

## Not covered
What we leave out on purpose, and where it belongs instead.

## Unsure
Choices that could go either way, and claims still missing a source.
```

A fresh agent will read this without your conversation, so put reasons in the plan and not only in the chat.

## Before writing the lesson

Run `physica-review-lesson` on the plan and settle the findings. Then show the author the question, the wrong idea, the beats in one line each, any figure that has to be built, and anything you are unsure about. Wait for their yes before `physica-write-lesson`.
