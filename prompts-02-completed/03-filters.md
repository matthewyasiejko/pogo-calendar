# Milestone 3: Filters

## Context

Read AGENTS.md, then docs/architecture.md and the M3 section of docs/milestones.md.
Relevant requirements: FR-4 (filter by item type), NFR-5 (usable on a phone).
Previous milestone: Month calendar, tagged m2-done. It is the backout point for this work.

## Goal

I can show only the item types I care about, and the whole calendar follows the filters.

## Scope

Build:

- Filter controls for the item types in the data (events, raid bosses, community days, raid hours, spotlight hours, other), built from the types that actually exist in `data/events.json`.
- All types on by default. Turning a type off hides it from every day. A reset control restores everything.
- Filter logic kept separate from the UI so it can be tested.
- Controls with comfortable tap targets that fit at about 375px.
  Do NOT build yet:
- The day detail panel
- Remembering filters between visits
- The server, Refresh button, launchd, scheduled workflows, or a second source

## Steps

1. Confirm the working tree is clean and the `m2-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, approach) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for the filter logic: all on, one off, only one on, none on, and reset.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass.
  Manual (for me to do):

1. Turn off raid bosses. Expected: they disappear from every day, and other types remain.
2. Turn everything off except one type. Expected: only that type remains.
3. Press reset. Expected: everything returns. Try the controls at phone width. Expected: easy to tap, no overflow.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Filters work across the whole grid, tests pass, and the controls are usable at phone width.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
