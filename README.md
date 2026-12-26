# Physica

Physica is a place to study physics. This repository holds its content and the website that shows it.

| Folder | What it holds |
| --- | --- |
| `content` | Notes, posts, the roadmap and authors. No code |
| `packages/content` | What each kind of content is, how it is checked and ordered, and how its Markdown is rendered |
| `packages/theme` | Colours, type and the look of lesson text |
| `apps/site` | The Astro website |

## Commands

Run these from the top of the repository, after `pnpm install`.

- `mise run dev` starts the website at <http://localhost:4321> and updates it as files change.
- `mise run preview` builds the website and shows the finished result.
- `mise run check` checks style, types and tests.

Without mise, use `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm lint`, `pnpm typecheck` and `pnpm test`.

## Content

Articles remain in `content/posts`. Draft articles are excluded from public routes and search.

Add learning modules under `content/notes/<module>/index.mdx`, with ordered notes alongside them (for example, `010-vectors.mdx`). Every entry needs a `title` in its frontmatter. Optional fields are `description`, `tags`, `related`, `created`, `updated`, and `draft`. The `related` field on modules contains other module slugs.

A module is available at `/<module>` and its notes use the filename without the numeric prefix, such as `/vectors`. Note slugs must be unique across modules. Published modules, notes, and blog posts populate the full-text search index automatically. The physical quantities and measurement module accompanies the first classical mechanics roadmap segment.
