# Milestone 2: Month calendar

## Context

Read AGENTS.md, then docs/architecture.md and the M2 section of docs/milestones.md.
Relevant requirements: FR-3 (monthly grid, current and next month, multi-day events on every day, past days visible), NFR-4 (Eastern time and local-time events), NFR-5 (phone width, Safari/Chrome/Firefox).
Previous milestone: Leek Duck to a plain list, tagged m1-done. It is the backout point for this work.

## Goal

The page shows a month calendar, with a switch between the current and next month, and every item appears on every day it runs.

## Scope

Build:

- A month grid in plain CSS grid (no calendar library) that reads `data/events.json`.
- A control to switch between the current month and next month, with the month name shown. "Today" is highlighted.
- A day-expansion function (separate from the UI, so it can be tested) that turns each item into one entry per day it runs, including days that fall in the next month.
- Past days stay visible with their items.
- `fixed` items convert to US Eastern before choosing their days. `local` items use their written dates and times as they are.
- A compact cell design that works at about 375px (short titles, a clear type marker, no horizontal scrolling), plus a roomier layout on desktop.
- Each item shown in a cell still links to its source page.
  Do NOT build yet:
- Type filters
- The day detail panel or "+N more" behavior (for now, cells may simply clip or scroll when crowded)
- The server, Refresh button, launchd, scheduled workflows, or a second source

## Steps

1. Confirm the working tree is clean and the `m1-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, approach, how you will handle crowded cells for now) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for day expansion: a one-day item, a multi-day item, an item that crosses a month boundary, a `local` item, and a `fixed` item near midnight Eastern.
5. Check the layout at about 375px wide and on desktop. Open it in Safari, Chrome, and Firefox if you can, and tell me what you could not check.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the day-expansion tests.
  Manual (for me to do):

1. Pick a multi-day event on Leek Duck. Expected: it appears on each of its days in the grid.
2. Switch to next month. Find an event that starts this month and ends next month. Expected: it shows on its days in both months.
3. Make the browser window about phone width, then open the page in Safari, Chrome, and Firefox. Expected: readable grid, no sideways scrolling, links work.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- The grid is correct for multi-day, cross-month, `fixed`, and `local` items.
- Tests pass and the layout holds at phone width.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
