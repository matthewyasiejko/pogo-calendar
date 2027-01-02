# Milestone 8: Categories and raid de-duplication

## Context

Read AGENTS.md, then docs/architecture.md and the M8 section of docs/milestones.md.
Relevant requirements: FR-10 (all raids under Raids, listed once), FR-11 (filter groups and Long-running), FR-9 (keep every source link).
Previous milestone: Second source and merging, tagged m7-done. It is the backout point for this work.

## Goal

Every raid is under the Raids filter and nowhere else, each is listed once, and "Other" is nearly empty.

## Scope

Build:

- Fix the type mapping in `src/sources/leekduck.ts`. It compares against "raid battles", "raid hour", and "community day", but Leek Duck sends hyphenated values, so those fall into "other". Map: `raid-battles` to raid boss; `raid-hour`; `raid-day`; `community-day`; `pokémon-spotlight-hour`; `max-battles` and `max-mondays` to max battle; `go-battle-league` to battle league; `go-pass`; `season`; `research` and `timed-research` to research; `event`, `choose-your-path`, and `pokémon-go-tour` to event. Log any unmapped value.
- Give Pokémon GO Hub the same treatment for raid days, so no source puts a raid in another type.
- Add the `raid` field from docs/architecture.md. Take tier from the raid-boss page's tier labels (the parser reads them and discards them now) and shadow from its section. For event-only items, take them from the title ("Mega", "5-star", "Shadow") and leave the tier empty if the title does not say.
- In `src/merge.ts`, fold boss-page items into matching `raid-battles` rotation items using the rules in docs/architecture.md. Never fold them into Raid Hours or Raid Days. Match names like "Tornadus (Therian)" against "Tornadus, Thundurus, and Landorus (Therian Formes)".
- Fill `raid.bosses` for rotation items from the title too ("Raikou, Entei, and Suicune in 5-star Raid Battles" has three), because future rotations are not on the raid-boss page.
- Make boss-page ids include the start date.
- Replace the type checkboxes with the FR-11 groups, derived in `web/src/filters.ts`. Long-running is a non-raid item lasting more than 168 hours.
- On each day, list short items before long-running ones so passes and seasons do not fill the three previews.
- Make calendar markers tell the groups apart (several types now start with the same letter).
  Do NOT build yet:
- Raid sub-filters (M9)
- Saved items or "New" markers
- A separate ongoing-events strip

## Steps

1. Run `git pull` (the scheduled refresh commits data daily). Confirm the working tree is clean and the `m7-done` tag exists. If not, stop and tell me.
2. List every distinct `data-event-type` in the fixtures and current data, then give a short plan (files, matching rules) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests with hyphenated types (save a fresh fixture if needed), raid folding (multi-boss title, Mega, Shadow against non-Shadow with the same name, Raid Hour not absorbing, unmatched boss kept), and the 168-hour boundary.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the new tests.
  Manual (for me to do):

1. Run `npm run refresh`, then `npm run dev`. Turn off every filter except Raids. Expected: rotations, bosses, Raid Hours, and Raid Days.
2. Turn off only Raids. Expected: no raid anywhere.
3. Open today. Expected: each current 5-star, Mega, or Shadow boss appears in one entry, not also on its own.
4. Turn off Long-running. Expected: GO Pass and the season disappear; Shadow Raid rotations stay.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- Raids are complete and unduplicated, the new groups work, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
