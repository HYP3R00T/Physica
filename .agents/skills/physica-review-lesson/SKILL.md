---
name: physica-review-lesson
description: Review a Physica lesson or plan with fresh agents that redo the physics, open the sources and read as a newcomer. Use when asked to review, criticise, fact-check or find shortcomings in a lesson, or to check a published lesson again.
---

# Physica review lesson

Find what is wrong with the lesson before a reader does. The reviewers find problems and don't fix them.

## Reviewers must be fresh

Start each reviewer as a new agent with no history of this conversation. In Claude Code, use a new general-purpose agent and not a fork, because a fork remembers everything. In Codex, spawn an agent.

If you can't start one, say so and stop. Rereading your own lesson isn't this review. Offer the author the reviewer prompts to run in a new session.

## Choose the reviewers

| Reviewer | Looks for | Plan | Lesson |
| --- | --- | --- | --- |
| [Newcomer](reviewers/newcomer.md) | Where a reader gets lost or bored | | yes |
| [Physicist](reviewers/physicist.md) | Wrong physics, numbers, limits | yes | yes |
| [Source checker](reviewers/source-checker.md) | Claims the source doesn't support | | yes |
| [Teacher](reviewers/teacher.md) | A lesson that is correct but doesn't teach | yes | yes |
| [Neighbour](reviewers/neighbour.md) | Bad fit with the path, too much, too little | yes | when links or symbols changed |

For a small change, use only the reviewers it concerns. Say how many you are starting.

## Give each one only what it should have

Prepare clean copies first, in `.agents/work/<name>/`:

- For the newcomer, `reader-copy.md`: start from what `pnpm lesson <name>` prints. It has the needs, the text in order and each figure's description, and it leaves out the private fields. Delete the first line if it only repeats the command, and the line saying that nobody has checked the physics. Where the text sends the reader to a figure, add after the guess what the figure then shows, in one line. Don't fix anything else: a description that gives away a guess is a finding.
- For everyone else, `review-copy.mdx`: the lesson file without `notes`, which tells a reviewer where to look and where not to. Only the neighbour gets `leftOpen`, as one line at the end of the paths you send. A plan is reviewed as it is.

Then send each reviewer this, with real absolute paths, and nothing else:

```text
Read <path to the reviewer file> and follow it exactly.
Review: <path>
You may also read: <paths, or "nothing else">
You are read-only. Don't change files in the repository.
```

| Reviewer | May also read |
| --- | --- |
| Newcomer | Nothing else |
| Physicist | `packages/figures/src/<figure>/` for each figure the lesson uses |
| Source checker | The source list, and `sources.md` |
| Teacher | `lesson-guide.md` |
| Neighbour | `lesson-guide.md`, `notation.md`, `content/lessons`, `content/notes` and `content/roadmap` |

Don't add what you think of the lesson, what worries you, or what was decided. If a reviewer needs that to follow the page, so would a reader, and that is a finding.

They can all run at the same time.

## Collect

Write the findings into `review.md` under the format below. Merge duplicates and keep who said what. Two reviewers finding the same thing on their own is worth noting. Never drop a finding because you disagree: that is for the next step.

```markdown
### 1. <Problem in one line>
- Severity: blocker, major or nit
- From: <reviewer>
- Where: <heading and a short quotation>
- Problem: <what is wrong, and what a reader would wrongly believe or do>
- Evidence: <calculation, source and place, or the reader's own words>
```

- **Blocker:** the physics is wrong, a source doesn't say it, or a reader can't get past it.
- **Major:** a reader is misled, lost or likely to leave.
- **Nit:** better, but nobody is harmed.

A blocker or major without evidence is marked **unverified**. If a reviewer failed or couldn't check something, write that down. Not checked isn't the same as fine.

Always include the newcomer's retelling. Compare it with what the lesson meant to teach: a wrong retelling is a finding even if they reported no problem.

Continue with `physica-resolve-review`.

## When to stop

Fresh reviewers will always find something, so don't chase an empty list.

- After fixes, run again only the reviewers whose area changed. Changed physics or numbers always go back to a new physicist.
- Stop when a round brings no new blocker or major.
- After three rounds, or when a new problem comes from an earlier fix, stop and show the author what is still open.

## Checking a published lesson again

Use this for a lesson that has been out for a while. Start the source checker and the physicist, and look for:

- Sources that moved, disappeared, or were corrected or withdrawn.
- Constants, records and "the latest" claims that have changed.
- Needs, links and symbols that no longer match the lessons around it.
- An open question that a newer lesson now takes up.

Report only what changed, with evidence. Don't rewrite what still holds.
