# Milestone 12: New event highlights

## Context

Read AGENTS.md, then docs/architecture.md and the M12 section of docs/milestones.md.
Relevant requirements: FR-14 (mark items added in the last 3 days), NFR-3 (keep last good data).
Previous milestone: Saved events, tagged m11-done. It is the backout point for this work.

## Goal

Items added to the calendar in the last 3 days stand out.

## Scope

Build:

- In `src/refresh.ts`, set `firstSeen` on ids not in the previous `events.json` and carry it over for existing ids, including when a source fails or items are merged.
- Items already present when this ships get no `firstSeen`. The same applies if there is no previous file.
- A "New" marker in the grid and the day panel (per boss in the raid list, and on the grid's Raids entry if any boss in it is new) when `firstSeen` is within 3 days, kept as one named constant.
  Do NOT build yet:
- A setting for the number of days
- Notifications
- Marking changed dates as new

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m11-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, how ids stay stable across raid folding) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for carry-over, a new id, a failed source, first run, and the 3-day boundary.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Run `npm run refresh`. Expected: nothing is marked New.
2. Delete one item from `data/events.json`, refresh, and reload. Expected: it returns marked New. Then run `git restore data`.
3. After the next real change from a source, Expected: only the added items are marked.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Only newly added items are marked, the mark expires, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
