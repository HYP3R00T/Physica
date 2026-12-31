---
name: physica-review-note
description: Review a Physica note with fresh agents that redo the physics, open the sources and read as a newcomer, then settle what they find. Use after writing a note, when asked to review, fact-check or criticise one, to check an older note again, or when a reader sends corrections.
metadata:
  version: "1.1.0"
---

# Physica review note

Find what is wrong with a note before a reader does. Whoever wrote it can't see its gaps, because they fill them in from memory. A fresh reader can't, so each reviewer is a new agent that has seen nothing of the work. This follows the [elephant goldfish model](https://egm.dev). Reviewers can share a blind spot, so a clean review is evidence and not proof.

## 1. Choose the reviewers

| Reviewer | Looks for | When |
| --- | --- | --- |
| [Physicist](reviewers/physicist.md) | Wrong physics, numbers, limits | Every new note, and every change to physics or a number |
| [Newcomer](reviewers/newcomer.md) | Where a reader gets lost or bored | Every new note, and a rewritten section |
| [Source checker](reviewers/source-checker.md) | Claims the source doesn't support | When sources were added or changed |
| [Teacher](reviewers/teacher.md) | A note that is correct but doesn't teach | When the topic is hard or the note is long |
| [Neighbour](reviewers/neighbour.md) | Repeats another note, clashes with it, or does too much | When links or symbols changed, or once for a finished unit |

For a small change, use only those it concerns. Say how many you are starting.

Start each one as a new agent with no history of this conversation, and not as a fork, which remembers everything. If you can't start one, say so and give Rajesh the prompts to run in a new session. Rereading your own note isn't this review.

## 2. Give each one only what it should have

Send this with real absolute paths, and nothing else. They can all run at once.

```text
Read <path to the reviewer file> and follow it exactly.
Review: <path>
You may also read: <paths, or "nothing else">
You are read-only. Don't change files in the repository.
```

| Reviewer | May also read |
| --- | --- |
| Newcomer | Nothing else |
| Physicist | The files of each drawing and figure the note uses, in `src/figures` |
| Source checker | `physica-note/references/sources.md` |
| Teacher | `physica-note/SKILL.md` |
| Neighbour | `physica-note/SKILL.md`, `notation.md` beside its references, `content/notes`, `content/roadmap` |

The newcomer reads a copy, `.agents/work/<name>/reader-copy.md`: what `pnpm note <name>` prints, without a first line that only repeats the command and without the line saying that nobody has checked the physics. Where the text sends the reader to a live figure, add in one line what it then shows. Everyone else reads the note itself.

Don't tell them what you think of the note, what worries you or what was decided, and don't send `content/still-to-check.md`. If a reviewer needs that to follow the page, so would a reader.

## 3. Collect

Merge duplicates and keep who said what. Give each finding a severity:

- **Blocker:** the physics is wrong, a source doesn't say it, or a reader can't get past it.
- **Major:** a reader is misled, lost or likely to leave.
- **Nit:** better, but nobody is harmed.

A blocker or major without a calculation, a source or the reader's own words is **unverified**. Never drop a finding because you disagree. Say what a reviewer couldn't check. Compare the newcomer's retelling with what the note meant to teach: a wrong retelling is a finding, even if they reported no problem.

## 4. Settle

Check each finding yourself before you act, because agreeing with a wrong one damages a correct note. Then give it one answer:

- **Fix.** It holds.
- **Contest.** It is wrong, and you can show it with a calculation, a source or a line on the page. "We meant it that way" isn't evidence, and you can't contest confusion.
- **Ask.** Only Rajesh can decide it: taste, scope, a rule of the project, or physics that good sources dispute.
- **Leave.** A nit that isn't worth a change.

Fix the cause, not each complaint. If a step, a reason or a term is missing, add it where the reader needs it, however long the note is. If the reader had it all and still got lost, try another order or better wording first. Never trim an explanation to make room.

Then run the checks in `physica-note`, and send changed physics or numbers to a new physicist. Stop when a round brings no new blocker or major. After three rounds, or when a fix causes a new problem, stop and show Rajesh what is open.

## 5. Report

Start with what Rajesh needs to decide. Then say what was wrong and is now fixed, what you contested and why, and what nobody could check. That last part also goes in `content/still-to-check.md`. If a rule would have caught a finding, or caused it, suggest changing the rule in `physica-note`.

## Checking an older note again

Start the source checker and the physicist. Look for sources that moved or were corrected, values that changed, links and symbols that no longer match the notes around it, and an open question that a newer note now takes up. Report only what changed.
