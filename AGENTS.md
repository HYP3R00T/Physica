# Project instructions

## Project context

Physica is an educational project: its content, and a static website that shows it. The website uses Astro and MDX, with no interface framework. It is one ordinary Astro project on Node.js, with pnpm.

- `content/notes`, `content/posts` and `content/roadmap` hold educational content.
- `src/schemas.ts` says what the top of each kind of content holds. Keep it small: a note needs a title and a description, and the rest is worked out or is part of the text. Don't add a field without being asked.
- `src/components/note` holds every component a note can use, and `list.ts` there says what each takes. `src/markdown` renders Markdown and equations, and `src/roadmap` orders the roadmap.
- `src/figures` holds the live figures in notes and the line on the home page. No framework and no 3D library. Build-time words stay in `about.ts`, out of the code readers download.
- `src/styles` holds the design of every page, as plain CSS. Colours, typefaces, text sizes and shared measures are named in `tokens.css` and nowhere else; a test checks it. Build a page from the pieces in `parts.css` before writing styles for it. The website has one light look, with no dark mode.
- `pnpm note` runs without Astro, so what it reads (`src/components/note/*.ts`, `src/markdown`, `src/figures`, `src/roadmap`) imports by relative path with its ending. Everything else can use `@/`.
- Readers should download as little as possible. Render at build time, and use a `client:` directive only where a page can't work without it.
- Equations are LaTeX in the source and MathML in the page, made by Temml at build time.
- A note is what there is to read about a topic of the roadmap. Notes are MDX and use only the components in `src/components/note`. Check one with `pnpm note <name>`. Doubts nobody has settled go in `content/still-to-check.md`.

## Working boundaries

- Keep changes within the requested scope. Preserve unrelated work, scientific meaning and existing content relationships.
- Follow existing conventions. Avoid unsolicited restructuring, dependencies or abstractions.
- Update references when moving or renaming content. Preserve public identifiers unless changing them is intended.
- Keep one README at the project root. Do not add documentation, audits or planning logs unless requested.
- Before writing a note or changing one, however small the edit, read `.agents/skills/physica-note/SKILL.md`. It holds the rules for size, shape, voice and colour. `physica-review-note` beside it checks a finished note, and `physica-humanizer` is for all prose.

## Verification and delivery

- Use `pnpm typecheck`, `pnpm test`, `pnpm lint` and `pnpm build` from the root as relevant to the change. Tests use Vitest and sit in `test`.
- Inspect visual changes in the browser. Report what was checked and any remaining limitations accurately.
- Keep responses concise. Commit, push or deploy only when requested, grouping authorised changes logically.
