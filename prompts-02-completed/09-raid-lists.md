# Milestone 9: Raid lists by tier

## Context

Read AGENTS.md, then docs/architecture.md and the M9 section of docs/milestones.md.
Relevant requirements: FR-15 (one compact raid list), FR-5 (source links), NFR-5 (phone width).
Previous milestone: Categories and raid de-duplication, tagged m8-done. It is the backout point for this work.

## Goal

I can read a day's raid bosses at a glance.

## Scope

Build:

- In the day panel, replace the separate raid boss and rotation entries with one "Raids" block: Normal, then Shadow, each split into 5-star, Mega, 3-star, and 1-star. Put bosses with no known tier under "Tier not listed"; do not guess. Hide empty headings.
- List names compactly (comma-separated or wrapping chips). Do not repeat the type, date, or source on each boss. Show one end date per heading, or per boss only where they differ.
- One link to the Leek Duck raid-boss page at the bottom. A name from a rotation event also links to its event page. Keep any other source link (such as Pokémon GO Hub) reachable.
- In each grid day, one "Raids" entry that names the 5-star and Mega bosses (truncated if long) and opens the day panel.
- Keep Raid Hours and Raid Days as their own entries with times.
- Put the grouping logic in its own tested module. Do not change stored data.
  Do NOT build yet:
- Raid sub-filters (M10)
- Saved items or "New" markers

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m8-done` tag exists. If not, stop and tell me.
2. Give a short plan with a text sketch of the block at 375px and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for grouping by tier and Shadow, unknown tiers, duplicate names across items, mixed end dates, and a day with no raids.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Open today. Expected: each boss once, under the right heading, with one raid page link at the bottom.
2. Open a day in a later week. Expected: upcoming rotation bosses are listed and their names open the event pages.
3. At phone width. Expected: the block is compact with no sideways scrolling.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Raids read as one list by tier, links work, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
