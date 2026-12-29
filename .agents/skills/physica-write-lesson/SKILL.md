---
name: physica-write-lesson
description: Write or rewrite a Physica lesson in MDX from an agreed plan. Use when drafting lesson text, its figures' descriptions, exercises, citations or frontmatter.
---

# Physica write lesson

Turn the agreed plan into a lesson. Work from `plan.md` and `evidence.md`. If there is no plan and the change is more than a correction, make one first with `physica-plan-lesson`.

Read [files and components](../physica-lesson/references/files-and-components.md), the [lesson guide](../physica-lesson/references/lesson-guide.md) and `physica-humanizer`. Then read `content/notes/physical-quantities-and-measurement/dimensions.mdx` and `measurement-uncertainty.mdx` for the way of writing, or a reviewed lesson once there is one.

## Order of work

1. **Say it plainly first.** Write each section's answer in two or three sentences, as you'd tell a friend who asked. If you can't, go back to the evidence.
2. **Write the argument in words**, section by section, without any picture. It has to hold on its own.
3. **Add the pictures it needs**, few and mostly still. For each: what it shows, what the reader should notice, and what it leaves out. Then cut the sentences that the picture has made needless.
4. **Write the opening and the close last**, together, since the close answers the opening. Say what the lesson builds on, and end with the question the next one takes up.
5. **Cut.** Read it once only to remove things. Repeated reasons, throat-clearing and sentences that describe the figure go first.

## While writing

- Use only claims in `evidence.md`. A new claim needs a new entry there first.
- Cite at the claim, with the exact place. Where the evidence says "not opened" or "a person must check", record it in `content/still-to-check.md`. Don't smooth it over.
- Work every example and exercise yourself. Check numbers, units and rounding with a calculation.
- Test each explanation on a nearby case. If the same reasoning would also "prove" something false, it is missing a condition, even when the result is right.
- Name the kind of each main idea in the margin at its first use, and the role of each key equation.
- Use an idea only after the reader has met it. Follow the order on the page, not the order in your head.
- Put the full working of each exercise in `<Answer>`. If readers may need a push first, give it in the question.
- If the plan turns out wrong while you write, change the plan and tell the author. Don't let the two drift apart.

## Before handing it over

Read the lesson from the top as someone who knows only what "Needs" lists, and fix what stops you. Then run the checks in [files and components](../physica-lesson/references/files-and-components.md) and look at the page in a browser, at phone width too.

Leave out `reviewed`, so that the page says it is a draft. Continue with `physica-review-lesson`: you wrote it, so you can't be the one to check it.
