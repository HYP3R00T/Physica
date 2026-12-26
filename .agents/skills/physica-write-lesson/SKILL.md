---
name: physica-write-lesson
description: Write or rewrite a Physica lesson in MDX from an agreed plan. Use when drafting lesson text, its figures' descriptions, exercises, citations or frontmatter.
---

# Physica write lesson

Turn the agreed plan into a lesson. Work from `plan.md` and `evidence.md`. If there is no plan and the change is more than a correction, make one first with `physica-plan-lesson`.

Read [files and components](../physica-lesson/references/files-and-components.md), the [lesson guide](../physica-lesson/references/lesson-guide.md) and `physica-humanizer`. Then read `content/lessons/oscillations/pendulum-period.mdx` for its rhythm, or a reviewed lesson once there is one.

## Order of work

1. **Say it plainly first.** Write each beat's answer in two or three sentences, as you'd tell a friend who asked. If you can't, go back to the evidence.
2. **Settle the figures.** For each: what it shows, what the reader can change, what they should notice, and what it gets wrong. Use a figure that exists before proposing a new one. The lesson can't name a view that isn't built.
3. **Write the beats** around the figures. The text says what the picture can't: why.
4. **Write the opening and the close last**, together, since the close answers the opening.
5. **Cut.** Read it once only to remove things. Repeated reasons, throat-clearing and sentences that describe the figure go first.

## While writing

- Use only claims in `evidence.md`. A new claim needs a new entry there first.
- Cite at the claim, with the exact place. Where the evidence says "not opened" or "a person must check", record it in `notes` at the top of the lesson. Don't smooth it over.
- Work every example and exercise yourself. Check numbers, units and rounding with a calculation.
- Test each explanation on a nearby case. If the same reasoning would also "prove" something false, it is missing a condition, even when the result is right.
- Use an idea only after the reader has met it. Follow the order on the page, not the order in your head.
- Put the full working of each exercise in `<Answer>`. If readers may need a push first, give it in the question.
- If the plan turns out wrong while you write, change the plan and tell the author. Don't let the two drift apart.

## Before handing it over

Read the lesson from the top as someone who knows only what "Needs" lists, and fix what stops you. Then run the checks in [files and components](../physica-lesson/references/files-and-components.md) and look at the page in a browser, at phone width too.

Leave `state: draft`. Continue with `physica-review-lesson`: you wrote it, so you can't be the one to check it.
