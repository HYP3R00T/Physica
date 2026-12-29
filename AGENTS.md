# Project instructions

## Project context

Physica is an educational project: its content, and a static website that shows it. The website uses Astro and MDX, with no interface framework. It is a pnpm workspace on Node.js.

- `content/notes`, `content/posts` and `content/roadmap` hold educational content.
- `packages/content` defines what each kind of content is, checks and orders it, and renders its Markdown. It must not import Astro's `astro:content` or anything from an app, so that other apps can use it.
- `packages/figures` holds the live figures in notes and the line on the home page. No framework and no 3D library. Build-time words stay in `about.ts`, out of the code readers download.
- `packages/theme` holds the design of every page, as plain CSS. Colours, typefaces, text sizes and shared measures are named in `tokens.css` and nowhere else; a test checks it. Build a page from the pieces in `parts.css` before writing styles for it. The website has one light look, with no dark mode.
- `apps/site` is the website. It reads `content` and must not hold content itself. `src/content.config.ts` connects the two.
- Readers should download as little as possible. Render at build time, and use a `client:` directive only where a page can't work without it.
- Equations are LaTeX in the source and MathML in the page, made by Temml at build time.
- A note is what there is to read about a topic of the roadmap. Notes are MDX and use only the components in `apps/site/src/components/note`, with `Definition`, `Callout` and `Video`. Check one with `pnpm note <name>`.

## Working boundaries

- Keep changes within the requested scope. Preserve unrelated work, scientific meaning and existing content relationships.
- Follow existing conventions. Avoid unsolicited restructuring, dependencies or abstractions.
- Update references when moving or renaming content. Preserve public identifiers unless changing them is intended.
- Keep one README at the project root. Do not add documentation, audits or planning logs unless requested.
- Detailed writing and curriculum workflows belong in task-specific skills, invoked when requested. They live in `.agents/skills`; for any work on a note, start with `.agents/skills/physica-lesson/SKILL.md`.

## Verification and delivery

- Use `pnpm typecheck`, `pnpm test`, `pnpm lint` and `pnpm build` from the root as relevant to the change. Tests use Vitest and sit in each package's `test` folder.
- Inspect visual changes in the browser. Report what was checked and any remaining limitations accurately.
- Keep responses concise. Commit, push or deploy only when requested, grouping authorised changes logically.
