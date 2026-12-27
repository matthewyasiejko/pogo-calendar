# Milestone 4: Day detail

## Context

Read AGENTS.md, then docs/architecture.md and the M4 section of docs/milestones.md.
Relevant requirements: FR-6 (open a day to see all its items, each linking to its source), NFR-5 (phone layout).
Previous milestone: Filters, tagged m3-done. It is the backout point for this work.

## Goal

Tapping or clicking a day opens a panel listing everything on that day, and busy grid cells stay tidy.

## Scope

Build:

- One day-detail component: a sidebar on desktop and a slide-up panel on phone-width screens, with a clear close control.
- Each item in the panel shows title, type, dates and times (Eastern for `fixed`, as written for `local`), and a link to its source page.
- The panel respects the current filters and updates if they change while it is open.
- Grid cells show the first few items and a "+N more" that opens the same panel.
- Keyboard-friendly open and close (Escape closes it).
  Do NOT build yet:
- The server, Refresh button, launchd, scheduled workflows, or a second source
- Remembering state between visits

## Steps

1. Confirm the working tree is clean and the `m3-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, approach, how many items each cell shows) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for any new logic (for example, how many items a cell shows and the "+N more" count).

## Verify

Automated:

- `npm test` and `npm run typecheck` pass.
  Manual (for me to do):

1. Open the busiest day. Expected: every item for it is listed, and each link opens the right page.
2. Check desktop width, then phone width. Expected: a sidebar on desktop, a slide-up panel on phone that I can close.
3. With the panel open, change a filter. Expected: the list updates to match.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Busy days are readable, the panel works on both layouts, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
