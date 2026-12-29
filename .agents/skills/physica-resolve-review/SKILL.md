---
name: physica-resolve-review
description: Work through review findings on a Physica lesson or plan, check each one, and fix what holds up. Use after a lesson review, or when the author or a reader sends corrections.
---

# Physica resolve review

You know why the lesson is the way it is. That makes you the right one to judge the findings, and the wrong one to trust when you want to dismiss them.

## Check, then sort

Check each finding against the lesson, a calculation or the source before deciding. Reviewers make mistakes too, and agreeing with a wrong finding damages a correct lesson. Then give it one answer:

- **Fix.** It holds. Write the exact change.
- **Contest.** It is wrong, and you can show it with a calculation, a source or a line on the page. "We meant it that way" isn't evidence.
- **Ask.** It depends on something only the author can decide: taste, scope, a rule of the project, or physics that good sources dispute.
- **Leave.** A nit that isn't worth a change.

Rules that keep this honest:

- You can't contest confusion. If a fresh reader got lost, they got lost. You can only choose how to fix it.
- Don't lower a severity to make a finding go away. Contest it openly.
- If two reviewers disagree on the physics, work it out yourself and find a source. If it stays open, ask.
- Fix the cause. When three findings come from one unclear idea, rewrite that idea once.
- Don't add a paragraph for every complaint. Try cutting or reordering first. A lesson that answers every reviewer gets longer and worse.
- Fix the plan and the evidence as well when they were wrong.

## Do it

Record the answer and a one-line reason under each finding in `review.md`. Then make the fixes, except where:

- the change alters what the lesson teaches, its wrong idea or its place on the path, or
- a source has to be checked by a person.

Those go to the author.

After the edits, run the checks again and send changed physics or numbers to a new physicist, as `physica-review-lesson` describes. Your own fix can be wrong in a new way.

## Tell the author

Start with what they need to decide, one question at a time if there are several. Then say what was wrong and is now fixed, what you contested and why, and what nobody could check. Give the blockers and majors; the nits can stay in the file.

If a finding would have been caught by a rule we don't have, suggest the rule. If a rule caused the problem, say that too.

A lesson is ready when no blocker or major is open and the author says so. Only a person who has checked the physics can write `reviewed: true` at the top. Never do it for them. Put whatever nobody could check in `content/still-to-check.md`, since `review.md` doesn't last.
