# Milestone 0: Walking skeleton

## Context

Read AGENTS.md, then docs/architecture.md and the M0 section of docs/milestones.md.
Relevant requirements: NFR-8 (free hosting, $0), NFR-11 (starts locally with one command).
Previous milestone: none. This folder currently holds only AGENTS.md, docs/, and prompts/.

## Goal

The project runs locally and shows a "hello" calendar page, and the same page is published on GitHub Pages at `https://<my-username>.github.io/pogo-calendar/`.

## Scope

Build:

- A git repository with a sensible `.gitignore` (node_modules, dist, .DS_Store, env files, logs). Do NOT ignore `data/`.
- `.nvmrc` set to 26, and a `package.json` with the scripts named in AGENTS.md: `dev`, `build`, `test`, `typecheck`, `format`.
- Strict TypeScript, Prettier, and Vitest set up.
- The folder structure from docs/architecture.md, with empty folders kept by a `.gitkeep` where needed.
- A Vite + TypeScript page in `web/` that shows a simple "pogo-calendar" heading and a short hello message. Set the Vite base path to `/pogo-calendar/` so it works on GitHub Pages.
- One trivial passing test.
- A GitHub Actions workflow in `.github/workflows/` that, on every push to `main`, installs dependencies, runs the tests, builds the page, and deploys it to GitHub Pages using GitHub's official Pages actions.
- A public GitHub repository named `pogo-calendar`, with this code pushed to `main`, and GitHub Pages set to deploy from GitHub Actions.
  Do NOT build yet:
- Any fetching, parsing, or data files
- The calendar grid, filters, or day panel
- A local server, the refresh job, launchd, or any scheduled workflow

## Steps

1. Confirm the folder holds only the kickoff files and Node 26 is active (`node -v`, and `node -p process.arch` should print `arm64`). If not, stop and tell me.
2. Give a short plan (files to create, approach) and wait for my OK.
3. Implement the scope in small steps, running the checks as you go.
4. GitHub setup needs me for the login. Ask me to run `brew install gh` if it is missing and then `gh auth login` myself, since it is interactive. Then create the public repo `pogo-calendar` with `gh`, and check that `git config user.email` is my GitHub no-reply address. Do not change it.
5. Turn on GitHub Pages with "GitHub Actions" as the source. Use `gh api` if you can, otherwise give me the exact clicks (repo Settings, Pages, Source).
6. For this milestone only, you may make one initial commit and push it to `main`, because the live page can only be checked after a push. Do NOT create a tag. The tag is made after I approve.

## Verify

Automated:

- `npm test` passes, `npm run typecheck` passes, `npm run build` succeeds.
- After the push, the GitHub Actions run finishes green (check with `gh run list` or `gh run watch`).
  Manual (for me to do):

1. Run `npm run dev` and open the address it prints. Expected: the hello page.
2. Run `npm test`. Expected: one test passes.
3. Open `https://<my-username>.github.io/pogo-calendar/` on my Mac and on my phone. Expected: the same hello page, with no broken styles or missing files.

## Done when

- Tests, type check, and build pass locally.
- The Actions run is green and the live page loads on my Mac and phone.
- The repo is public, and no secrets or personal info are in it.

## Hand back

Do not tag and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
