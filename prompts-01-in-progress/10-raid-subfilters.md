# Milestone 10: Raid sub-filters

## Context

Read AGENTS.md, then docs/architecture.md and the M10 section of docs/milestones.md.
Relevant requirements: FR-12 (tier, Normal/Shadow, and kind sub-filters), NFR-5 (phone width).
Previous milestone: Raid lists by tier, tagged m9-done. It is the backout point for this work.

## Goal

I can narrow raids by tier, Normal or Shadow, and kind, and my choices are still there next time.

## Scope

Build:

- Under the Raids filter, controls for tier (1-star, 3-star, 5-star, Mega), Normal/Shadow, and kind (bosses and rotations, Raid Hours, Raid Days). All on by default.
- The filters apply to each boss in the raid list, and empty tier headings are hidden. A raid item shows only if it passes every group. The tier filter does not hide items with no known tier.
- Turning off Raids hides all raids and disables the sub-filters. Make the sub-filters collapsible so they stay compact on a phone.
- Remember all filter choices in `localStorage`, with safe fallback if it is missing or unreadable. Reset restores everything.
  Do NOT build yet:
- Saved items or "New" markers
- New data fetching or parsing

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m9-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, filter state shape, layout at 375px) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for combined filters, unknown tiers, and loading bad stored values.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Show only Shadow. Expected: only shadow raids among raids; other groups unaffected.
2. Turn off 1-star and 3-star. Expected: those bosses disappear.
3. Reload. Expected: choices persist. Press Reset. Expected: everything returns.
4. At phone width, use the controls. Expected: comfortable to tap, no sideways scrolling.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Sub-filters work together, persist, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
