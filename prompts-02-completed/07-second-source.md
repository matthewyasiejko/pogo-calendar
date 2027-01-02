# Milestone 7: Second source and merging

## Context

Read AGENTS.md, then docs/architecture.md and the M7 section of docs/milestones.md.
Relevant requirements: FR-8 (more sources into one list), FR-9 (combine duplicates, keep every source link), NFR-6 (politeness and terms), NFR-9 (isolated, tested sources), NFR-3 (one source failing must not break the others).
Previous milestone: Hosted refresh, tagged m6-done. It is the backout point for this work.

## Goal

The calendar draws on two sources, shows events from both in one list, and an event reported by both appears once with links to both.

## Scope

Build:

- First, propose 2 or 3 candidate sources (for example Pokémon GO news sites), with what each offers beyond Leek Duck and a note on its terms and robots rules. Wait for me to pick one.
- The chosen source in its own file in `src/sources/`, with saved sample pages in `test/fixtures/` and parser tests.
- `src/merge.ts`: combine items from all sources and de-duplicate the same event (match on normalized title and overlapping dates, and explain your matching rules). The merged item keeps every source in `sources`. Items that only one source has stay as they are.
- Show all of an item's sources in the day panel, each as a link.
- Make sure a failure in one source keeps the other source working, with a warning for the broken one.
  Do NOT build yet:
- A third source
- New visual features beyond showing multiple source links
- Anything from the "Not yet" list in docs/milestones.md

## Steps

1. Confirm the working tree is clean and the `m6-done` tag exists. If not, stop and tell me.
2. Propose candidate sources and wait for my choice.
3. Give a short plan (files, matching rules) and wait for my OK.
4. Implement the scope in small steps, running the tests as you go.
5. Add merge tests: the same event in both sources, an event in only one, near-duplicates that should NOT merge, and one source failing.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the merge tests.
  Manual (for me to do):

1. Run `npm run refresh`, then find an event both sources list. Expected: it appears once, with two source links.
2. Find an event only one source has. Expected: it still appears.
3. Break one source on purpose (for example, point it at a bad address). Expected: the other source still works, and the page warns about the broken one.
   (The hosted-page check happens when we close the milestone, after the push. The hosted data should include both sources after the next refresh.)

## Done when

- Two sources feed one merged list, duplicates combine correctly, a failing source is isolated, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
