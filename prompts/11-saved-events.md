# Milestone 11: Saved events

## Context

Read AGENTS.md, then docs/architecture.md and the M11 section of docs/milestones.md.
Relevant requirements: FR-13 (save items and filter to them), NFR-5, NFR-7 (no accounts or personal data).
Previous milestone: Raid sub-filters, tagged m10-done. It is the backout point for this work.

## Goal

I can save items, spot them in the calendar, and view only saved ones.

## Scope

Build:

- A save/unsave button (star) on each item in the day panel, including each boss in the raid list, with an accessible label.
- A star marker on saved items in the grid, listed first on each day.
- A "Saved only" toggle. When on, it shows all saved items regardless of the other filters.
- Store saved ids in `localStorage` in their own module, with safe fallback.
  Do NOT build yet:
- Sync between devices
- Reminders, notifications, or calendar export
- "New" markers

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m10-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, storage format, sorting) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for save, unsave, bad stored data, the Saved only filter, and ordering.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Save an item and reload. Expected: still starred.
2. Turn on Saved only with Raids off. Expected: saved items show, including saved raids.
3. Unsave it. Expected: the star and the entry disappear from Saved only.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Saving persists on the device, the filter works, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
