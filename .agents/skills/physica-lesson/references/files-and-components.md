# Files and components

This describes `dev` on 26 December 2026. The shared lesson components and figure kit are still being built there, so look at the folders below before relying on this page, and correct it when it is behind.

## Where a lesson lives

`content/notes/<module>/<number>-<slug>.mdx`, for example `content/notes/physical-quantities-and-measurement/010-quantities-and-units.mdx`.

- The number sets the order inside the module and isn't part of the address. Leave gaps of ten.
- The slug is the public address. It must be unique across all notes and modules. Use it for `.agents/work/<slug>/` too.
- `index.mdx` introduces the module. Its `roadmap` field names the roadmap segment the module covers.

The fields a note may have are defined in `packages/content/src/schemas.ts`. Today that means `title`, `description`, `authors` (needed to publish), `tags`, `related`, `created`, `updated`, `draft` and `hide`. `draft: true` only labels a note as unfinished, and readers can still see it. `hide: true` keeps it off the site. New lessons get both.

What a lesson needs, its check question, its sources and its open question's destination have no fields yet. Until they do, put them in an MDX comment under the frontmatter, headed "Notes for the author". Don't invent fields: unknown ones are dropped without a warning.

## Writing it

- Lessons use components without importing them. The list is the automatic imports in `apps/site/astro.config.mjs`, today `Callout`, `Definition` and `Video`. Open each file for its props, and use what exists before asking for a new one.
- Equations use `$...$` in a line and `$$` on lines of their own.
- Start at `##`. The page prints the title.
- MDX reads `{` and `<` as code outside equations. Write "less than" or put it in an equation.
- A figure that doesn't exist yet is a separate piece of work. Describe it fully in the lesson and tell the author.

## Checks

From the repository root: `pnpm test`, `pnpm typecheck` and `pnpm build`. The build catches broken MDX, equations and duplicate addresses. It can't catch wrong physics. To see the page, run `mise run dev` and open `http://localhost:4321/<slug>`. A hidden lesson has no page there either, so remove `hide` while you look and put it back before committing.
