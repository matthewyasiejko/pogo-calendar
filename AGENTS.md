# pogo-calendar

A personal Pokémon GO calendar. A daily data job pulls events and raid bosses from online sources (Leek Duck first), normalizes them into one list, and a static web page shows them in a filterable month calendar, with every item linking to its source.

## Read first

- docs/idea.md, docs/requirements.md, docs/architecture.md, docs/milestones.md, docs/decisions.md

## Stack and commands

- Stack: Node.js 26 LTS, TypeScript (strict), Vite (calendar page), Vitest, Prettier. No calendar library. Hosting on GitHub Pages; scheduled refresh by GitHub Actions.
- Machine: Apple Silicon Mac (arm64), Node installed with nvm. Use `.nvmrc`.
- Install: `npm install`
- Run page (dev): `npm run dev`
- Refresh data (from M1): `npm run refresh`
- Force a same-day refresh/cache bypass: `FORCE_REFRESH=1 npm run refresh`
- Run everything locally: `npm start`
- Test: `npm test`
- Type check: `npm run typecheck` Format: `npm run format`
- Keep these script names stable. If you add or change a command, update this section.
- Install the macOS daily refresh: `./scripts/install-launchd.sh`
- Remove it: `./scripts/uninstall-launchd.sh`

## Conventions

- Folders are defined in docs/architecture.md ("Project structure"). Do not invent new top-level folders without asking.
- One file per source in `src/sources/`. Each source fetches and parses one site and returns items in the common format. A source never imports another source.
- Common item format: `id`, `title`, `type`, `timeKind` (`fixed` or `local`), `start`, `end`, `sources` (list of `{ name, url }`). See docs/architecture.md.
- Dates and times: use the Temporal API. Fixed-moment items display in US Eastern (`America/New_York`). Local-time items have no time zone and display as written.
- The calendar page only reads `data/events.json` and `data/status.json`. It never fetches from source sites.
- Politeness to sources: one fetch per page per run, a descriptive User-Agent, a short delay between requests, cache responses. Check a site's terms and robots rules before writing its fetcher. If a site blocks requests, stop and report it. Do not work around blocks.
- Error handling: a failing source must never crash the whole job. Record the failure in `status.json`, keep that source's last good items, and continue.
- Logging: short console lines with the source name, item count, and any error.
- Tests: parser tests run against saved pages in `test/fixtures/`. Add a test with every new behavior.
- Code style: strict TypeScript, no `any` without a comment explaining why, small functions, Prettier formatting.
- `data/` is committed on purpose, because the published site serves it.

## Working rules

- Build only the milestone you were asked to build. Do not start later milestones or add unrequested features.
- Before coding, state a short plan. If something in the docs is unclear or conflicts, ask rather than guess.
- Run the tests and the manual check before saying a milestone is done.
- Stop at the end of each milestone and wait for the human to test and approve.
- This repository is PUBLIC. Never commit secrets, tokens, passwords, or personal information. Keep any configuration in environment variables or an ignored file.
- Git identity is already set to the owner's GitHub no-reply address. Do not change it.
- Do not commit, tag, or push unless the current prompt says to. The close-milestone prompt does the commit, tag, and push.
- Keep changes small and reviewable. Do not refactor unrelated code.
- If you change structure, the data model, or a decision, say so in your hand-back so the docs can be updated.

## Current state

- Last completed milestone: M7 Second source and merging
- Next milestone: M8 Categories and raid de-duplication (M9 to M13 also planned in docs/milestones.md)
- Known issues: Leek Duck Terms of Use/acceptable-use page was not discoverable; robots.txt has only sitemap declarations. Pokémon GO Hub has no dedicated terms page, but its robots.txt allows normal crawling except `/wp-admin/`. Safari and Firefox M2 layout checks could not be performed in this environment. GitHub's 60-day safeguard relies on daily data commits; GitHub documentation does not explicitly confirm how `GITHUB_TOKEN` commits count toward repository activity. The real M7 refresh did not contain an overlapping event for the duplicate manual check.
- Open question: none for M7
