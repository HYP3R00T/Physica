---
name: physica-lesson
description: Start or continue work on a Physica lesson and find the right next step. Use when asked to make, continue or finish a lesson, or when it is unclear which Physica lesson skill applies.
---

# Physica lesson

Find where the lesson stands, open the skill for the next step, and follow it. This skill only routes and holds the rules the others share.

## The method

The skills adapt the [elephant goldfish model](https://egm.dev), which was made for software design.

- **The elephant** is the agent that works with the author. It remembers the conversation, the choices and the reasons.
- **The goldfish** are fresh agents that have seen none of that. They read what is on the page and say what is missing, unclear or wrong.

An author can't see the gaps in their own lesson, because they fill them in from memory. A goldfish can't, and neither can a reader.

A software plan can be checked against its code. A lesson has to be checked against nature, so our reviewers also redo the physics and open the sources. They can share the same blind spots, so a clean review is evidence, not proof. The author decides what is true and what is published.

## Steps

| What exists | Next step | Skill |
| --- | --- | --- |
| No topic yet | Choose one | `physica-next-topic` |
| A topic | Gather evidence | `physica-research` |
| Evidence | Plan the lesson | `physica-plan-lesson` |
| A plan nobody fresh has read | Review the plan | `physica-review-lesson` |
| A reviewed plan the author agreed to | Write the lesson | `physica-write-lesson` |
| A draft | Review the draft | `physica-review-lesson` |
| Review findings | Settle them | `physica-resolve-review` |
| A published lesson that may be out of date | Check it again | `physica-review-lesson` |

Start at the step that fits. A small correction needs the correction and a check of that part, not the whole path.

The author decides three times: the topic, the plan, and whether the lesson is ready. Between those, keep working and don't ask for permission at every step.

## Working files

Keep them in `.agents/work/<name>/`, which git ignores. Use the file name the lesson will have, since that is its permanent address:

- `evidence.md`: claims, sources, wrong ideas
- `plan.md`: what the lesson will do
- `review.md`: findings and what was decided about each

They are scratch. Anything that must last goes into the lesson itself, or into `content/still-to-check.md`: doubts, what a person must still check, the wrong idea behind the lesson, and where an open question is taken up.

## Shared rules

Read the ones a step needs:

- [Lesson guide](references/lesson-guide.md): what a Physica lesson is, its voice, pictures and links
- [Sources](references/sources.md): what to cite, what to trust, what may not be used
- [Notation](references/notation.md): symbols and conventions
- [Files and components](references/files-and-components.md): where things live and how to write them in MDX

Prose follows `physica-humanizer`.

The guide marks some rules as **settled** and others as **trial**. Settled rules came from the author. Trial rules are proposals: follow them, but say so when one makes a lesson worse. When the author decides something, update the rule here so that the next lesson has it.
