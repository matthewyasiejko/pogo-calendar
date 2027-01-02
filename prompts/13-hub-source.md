# Milestone 13: Fix the Pokémon GO Hub source

## Context

Read AGENTS.md, then docs/architecture.md and the M13 section of docs/milestones.md.
Relevant requirements: FR-8 and FR-9 (merge sources, keep every link), NFR-3 (keep last good data), NFR-9 (tested parsers).
Previous milestone: New event highlights, tagged m12-done. It is the backout point for this work.

## Goal

Pokémon GO Hub events stop silently disappearing, without adding duplicates.

## Scope

Build:

- Fix `parseEventRange` in `src/sources/pokemon-go-hub.ts`. It only reads single-day "Month D, YYYY, from X to Y". It must also read "Tuesday, December 29, 2026, at 10:00 a.m. to Monday, January 4, 2027, at 8:00 p.m." and a start date without a year.
- Keep Hub items that have not ended after they drop out of the RSS feed.
- Skip roundup posts such as "This Week in Pokémon GO" and monthly event lists.
- Merge reworded titles, such as "Super Mega Froslass Raid Day" and "Froslass Super Mega Raid Day" (same words, overlapping dates, same time kind). Do not loosen matching further.
- Log and show a warning when a source succeeds but yields no items.
  Do NOT build yet:
- A third source
- Fetching individual Hub post pages

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m12-done` tag exists. If not, stop and tell me.
2. Fetch the feed once. Report how many posts it holds, how many parse, why the others do not, and which events Hub has that Leek Duck lacks. Then recommend fixing or removing the source, and wait for my choice.
3. Implement the scope in small steps, running the tests as you go.
4. Add fixtures from the current feed and tests for both date forms, retention, expiry, roundup skipping, and reworded titles.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Run `npm run refresh`. Expected: a count for Hub, or a clear warning if zero.
2. Find an event on both sites. Expected: one entry with two links.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- My chosen outcome is in place, no duplicates appear, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
