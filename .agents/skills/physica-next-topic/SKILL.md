---
name: physica-next-topic
description: Choose which Physica lesson to work on next, and spot gaps in the path. Use when asked what to write next, which topic to pick up, or what the curriculum is missing.
---

# Physica next topic

Recommend one lesson to write next, with a reason the author can argue with. The author chooses.

## 1. See what exists

From the repository root:

```bash
node .agents/skills/physica-next-topic/scripts/roadmap-status.mjs
```

It lists every note with its state, and the roadmap segments nearest to being teachable. Give it a segment name to see that segment's topics, needs and what it opens. `content/still-to-check.md` says which open questions wait for a lesson. Also look in `.agents/work/` for lessons already started.

The script repeats what the files say, and the files aren't always right. Most physics segments record the reading order as if it were a requirement, and one segment often mixes early and late material. Electrostatics lists Green's functions, though Coulomb's law needs only algebra and vectors. The ranking is a list to pick from, not advice. So judge a **lesson**, not its segment: which ideas would be missing without each requirement?

[The first stops](references/first-stops.md) gives a proposed order for the start of the path.

## 2. List a few candidates

Three or four, taken from:

1. Something the author asked for.
2. A lesson already started, unless someone else has it. Ask if you can't tell.
3. The first place where a reader following the path has nothing to read. The proposed order isn't approved, so you may pass over a stop, but say so.
4. A question an earlier lesson left open, or a "leads to" that goes nowhere.
5. The other half of a crossing whose first half exists.

## 3. Compare them

- **Reachable.** Can a reader understand it with what is already published, or with one short recap?
- **Opens.** What does it let us teach afterwards?
- **Wrong idea.** Is there a belief people really hold that it can overturn?
- **Picture.** Is there something to see, and can it turn into the mathematics?
- **Size.** Does one question cover it, in about five beats? If not, split it now.

A lesson that can't be reached is out, however attractive it is. That includes one already started: name the lesson that has to come first.

## 4. Recommend

Reply in a few sentences: the question the lesson answers, what it needs, what it opens, the wrong idea behind it, and why it beats the runner-up. Say what is weakest about your choice.

If you found a wrong requirement or a hole in the path, list it separately. Don't change the roadmap unless asked.

Once the author picks, copy the reason and the runners-up into the top of the lesson's `evidence.md`, so they outlive the chat. Continue with `physica-research`.
