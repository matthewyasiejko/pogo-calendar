# Milestones

## Not yet (cut from first version)

- Accounts, sharing, or other users
- Notifications and reminders
- Syncing to Google or Apple Calendar
- A native mobile app
- Anything beyond events and raid bosses (Pokédex or catch-rate tools, for example)

## M0: Walking skeleton

- Goal: the project runs locally, and a "hello" calendar page is published on GitHub Pages.
- Covers: foundation for everything; NFR-8 ($0), NFR-11 (one-command start)
- Includes: initialize the repo; Vite + TypeScript page; Vitest with one trivial passing test; create the public GitHub repo `pogo-calendar` (install GitHub's `gh` tool with Homebrew and log in); a GitHub Actions workflow that builds the page and deploys it to GitHub Pages; the site's base path set so it works at `username.github.io/pogo-calendar`.
- Manual check:
  1. `npm run dev` shows the hello page locally.
  2. `npm test` passes.
  3. Open `https://<username>.github.io/pogo-calendar/` on your Mac and on your phone and see the same hello page.
- Commit point: tag `m0-done`

## M1: Leek Duck to a plain list

- Goal: real upcoming items from Leek Duck show up as a simple dated list, each linking to its source.
- Covers: FR-1, FR-2, FR-5; NFR-6 (terms and robots check, one fetch per run, caching), NFR-9
- Includes: first inspect Leek Duck's pages and decide how to extract data; check its terms and robots rules; save sample pages in `test/fixtures/`; a Leek Duck source module and the normalizer (title, type, timeKind, start, end, source link); a refresh command that writes `data/events.json` and a basic `data/status.json`; a plain list on the page; the deploy workflow also publishes the data files.
- Manual check:
  1. Run the refresh command and open `data/events.json`. Spot-check three items against Leek Duck's site (title, dates, type).
  2. The page shows a dated list, and clicking an item opens the right Leek Duck page.
  3. `npm test` passes parser tests against the saved pages.
  4. Deploy check: push, wait for the deploy, and see the same list on the hosted page.
- Commit point: tag `m1-done`

- M1 deviations/completion: Leek Duck's robots.txt contains sitemap declarations and no allow/disallow directives; no Terms of Use or acceptable-use page was discoverable, only a privacy policy was found. The event listing and raid-boss pages are parsed directly, with Cheerio and saved fixtures; event detail schedule JSON was inspected and represented in fixtures. A Temporal polyfill is used for consistent date handling. The refresh also emits raid-boss items and their `/raid-bosses/` source link. Human spot checks passed.

## M2: Month calendar

- Goal: a visual month grid for the current and next month.
- Covers: FR-3; NFR-4 (Eastern and local-time handling), NFR-5 (phone width, three browsers)
- Includes: month grid with a switch between current and next month; every item expanded onto every day it runs, including spills into the next month; past days stay visible; fixed-time items converted to Eastern, local-time items shown as written; responsive layout.
- Manual check:
  1. Find a multi-day event on Leek Duck. It appears on each of its days in the grid.
  2. A multi-day event crossing a month boundary also shows in the next month.
  3. At phone width (about 375px) the grid is readable, and it opens in Safari, Chrome, and Firefox.
  4. Tests cover day expansion, including month boundaries and both timeKinds.
  5. Deploy check: hosted page shows the grid.
- Commit point: tag `m2-done`

- M2 deviations/completion: the calendar is a fixed six-week, plain CSS-grid view for the selected month, with items expanded by a separate tested module; fixed items use Eastern dates and local items use written dates. Past and outside-month days remain visible. Crowded cells scroll internally because day detail and "+N more" behavior are deferred to M4. Automated tests and type checking pass, and the 375px Chromium layout has no horizontal scrolling; Safari and Firefox could not be checked in this environment.

## M3: Filters

- Goal: show only the item types you care about.
- Covers: FR-4
- Includes: type filter controls (events, raid bosses, community days, raid hours, spotlight hours, other); filters affect the whole grid; a clear all/reset.
- Manual check:
  1. Turn off raid bosses. They disappear from every day and the other types stay.
  2. Turn off everything but one type and confirm only that type remains.
  3. Reset restores everything, and the controls are usable with a thumb on a phone.
  4. Deploy check: filters work on the hosted page.
- Commit point: tag `m3-done`
- M3 deviations/completion: filter controls are built from the item types present in `data/events.json`, all types are enabled initially, reset restores all available types, and filtering is applied to every rendered day. Filter state and filtering logic live in a separate tested module. Automated tests and type checking pass; phone-width and hosted-page checks are left to the manual close/hosted verification. M3 is complete and tagged `m3-done`.

## M4: Day detail

- Goal: tap or click a day to see everything on it.
- Covers: FR-6; NFR-5
- Includes: one day-detail component, a sidebar on desktop and a slide-up panel on phone; each item listed with its source link; respects the current filters; busy grid cells show the first few items and a "+N more" that opens the panel.
- Manual check:
  1. Open the busiest day. Every item for it is listed, and the links work.
  2. Desktop shows a sidebar, and phone width shows a slide-up panel you can close.
  3. Change a filter with the panel open. The list matches.
  4. Deploy check: works on the hosted page, including on your phone.
- Commit point: tag `m4-done`
- M4 deviations/completion: grid cells show the first three items and a "+N more" control. The day panel lists all currently filtered items with source links and formatted dates/times, and closes with Escape or its close controls. Automated tests, type checking, and build pass. Browser checks confirmed all 12 items appeared for a busy day, filtering updated the open panel, Escape closed it, and desktop/phone layouts use a sidebar/fixed bottom panel. Human approval received; hosted-page verification follows deployment.

## M5: Refresh and reliability (local), completes the MVP

- Goal: the data keeps itself current on your Mac, and problems are visible.
- Covers: FR-7 (local); NFR-2, NFR-3, NFR-10, NFR-11
- Includes: a single command starts the local server and page; a Refresh button that reruns the job; refresh on startup if data is over 24 hours old; a macOS launchd job for the daily refresh; "last updated" shown on the page; per-source warning when a fetch fails, with the last good data kept; per-source success and item count in `status.json`.
- Manual check:
  1. `npm start` serves the page, and Refresh updates the "last updated" time.
  2. Simulate a failure (for example, turn off Wi-Fi and refresh). The old data stays, with a visible warning.
  3. Edit `sources.leekduck.lastSuccess` in `data/status.json` to a time over 24 hours old and restart. It refreshes by itself.
  4. Run `./scripts/install-launchd.sh`, then `launchctl list | grep com.pogo-calendar.refresh` shows the daily job. Run `./scripts/uninstall-launchd.sh` to remove it.
  5. Deploy check: the hosted page is unaffected, remains read-only, and still loads.
- Commit point: tag `m5-done` (MVP)
- M5 deviations/completion: the local Refresh button bypasses the cache; startup and launchd refreshes retain the daily cache behavior. Source page requests time out after 12 seconds each to keep manual refresh under 30 seconds. The Refresh control is absent from the static hosted page. launchd runs daily at 6:00 AM, on load, and after wake if the scheduled time was missed. Automated checks passed; human testing and approval received.

## M6: Hosted refresh (phone access with no laptop)

- Goal: the hosted calendar updates itself daily, so you can use it from your phone anytime.
- Covers: NFR-2, NFR-3, NFR-8, NFR-11, hosted FR-7
- Includes: first, test whether Leek Duck responds to requests from GitHub's servers; a scheduled GitHub Actions workflow that runs the refresh, commits changed data, and redeploys the page; a manual "run workflow" option for on-demand refresh (the hosted answer to the open Refresh question), usable from the GitHub website or app; a safeguard for GitHub's 60-day inactivity rule on scheduled workflows; the failure warning and "last updated" time on the hosted page.
- Manual check:
  1. Trigger the workflow manually. The run succeeds, a data commit appears (if anything changed), and the hosted page updates.
  2. The hosted page shows a fresh "last updated" time.
  3. The next day, confirm the scheduled run happened on its own.
  4. If GitHub's servers get blocked by the source, the page shows the warning instead of silently going stale.
- Commit point: tag `m6-done`
- M6 deviations/completion: a GitHub-hosted probe confirmed Leek Duck responded successfully with 68 items. The refresh workflow runs on a daily schedule and by manual dispatch, commits changed data, and explicitly dispatches the Pages deployment because `GITHUB_TOKEN` pushes do not trigger other workflows. The public-repository 60-day safeguard is the daily data commit, subject to GitHub's repository-activity behavior. The hosted page already renders the last-success time and per-source warning from `status.json`.

## M7: Second source and merging

- Goal: more complete data from more than one site, in one list.
- Covers: FR-8, FR-9
- Includes: choose a second source (such as a Pokémon GO news site) and check its terms; its own source module with saved sample pages and parser tests; the merge step that combines and de-duplicates the same event across sources and keeps every source link; the day panel shows all sources for an item.
- Manual check:
  1. Find an event listed by both sources. It appears once with two source links.
  2. An event only one source has still appears.
  3. Break one source on purpose. The other keeps working, with a warning for the broken one.
  4. Deploy check: the hosted data includes both sources after the next refresh.
- Commit point: tag `m7-done`
- M7 deviations/completion: Pokémon GO Hub was selected as the second source. Its RSS feed is parsed by an isolated source module with a saved fixture; robots.txt allows normal crawling except `/wp-admin/`, and no dedicated terms page was found. Refresh now fetches both sources independently, keeps previous items for a failed source, and merges/deduplicates items. Matching uses normalized titles and overlapping date ranges, with the same `timeKind`; near-duplicates and non-overlapping dates remain separate. Automated tests and real refresh passed. The real refresh returned 68 Leek Duck items and 4 Hub items, with no overlapping event available for the live duplicate check.

## M8: Correct categories and one entry per raid

- Goal: raids are all in one place, listed once, and "Other" is nearly empty.
- Covers: FR-10, FR-11
- Includes: fix the category mapping; raid tier and shadow data; fold boss-page entries into rotation events; new filter groups including Long-running; short items listed before long-running ones on each day.
- Manual check:
  1. Refresh. Only Raids shows any raid, Raid Hour, or Raid Day.
  2. A current 5-star, Mega, or Shadow boss appears once, with both source links.
  3. Turning off Long-running removes passes and seasons but keeps Shadow Raid rotations.
- Commit point: tag `m8-done`
- M8 deviations/completion: Leek Duck's hyphenated event types now map to the FR-11 categories, with unmapped values logged as `other`; Pokémon GO Hub Raid Days are raids. Raid items carry tier, Shadow, and boss metadata, boss-page IDs include the start date, and matching boss-page entries are folded into raid rotations while unmatched bosses remain separate. The UI derives FR-11 filter groups, applies the strict 168-hour Long-running boundary, places short items before long-running items in day previews, and uses distinct group markers. Automated tests and manual approval passed.

## M9: Raid lists by tier

- Goal: read all of a day's raid bosses at a glance.
- Covers: FR-15
- Includes: one raid block in the day panel, grouped by Normal or Shadow and by tier, with one raid page link at the bottom; one Raids entry per grid day.
- Manual check:
  1. Open today. Each boss appears once, under the right tier and under Normal or Shadow.
  2. There is one raid page link at the bottom, and rotation names still open their event pages.
  3. The list reads well at phone width.
- Commit point: tag `m9-done`
- M9 deviations/completion: the page groups raid-boss entries into one Normal/Shadow tier list, puts unknown tiers under "Tier not listed", deduplicates boss names, shows mixed end dates per boss, and keeps Raid Hours and Raid Days separate. The grid shows one Raids entry with a compact 5-star/Mega summary. Raid grouping lives in a tested `web/src/raids.ts` module, and stored data remains unchanged. Automated tests and manual approval passed.

## M10: Raid sub-filters

- Goal: show only the raid tiers and kinds you care about.
- Covers: FR-12
- Includes: tier, Normal/Shadow, and kind controls under Raids; filter choices remembered on the device.
- Manual check:
  1. Show only Shadow. Only shadow raid items remain among raids.
  2. Turn off 1-star and 3-star. Those bosses disappear.
  3. Reload. The choices are still set, and Reset restores everything.
- Commit point: tag `m10-done`
- M10 deviations/completion: raid tier, Normal/Shadow, and kind controls live under the Raids filter, are collapsible and disabled while Raids is off, combine with the main filter groups, and preserve raid items with unknown tiers. Choices are validated and persisted in browser storage with safe fallback, and Reset restores all defaults. Automated tests, type checking, build, and a 375px browser check passed; manual approval was received.

## M11: Saved events

- Goal: mark the items you care about and view just those.
- Covers: FR-13
- Includes: a save button in the day panel, a marker in the grid, and a "Saved only" filter.
- Manual check:
  1. Save an item, reload, and it is still marked.
  2. "Saved only" shows just saved items.
  3. It works on the hosted page on your phone.
- Commit point: tag `m11-done`
- M11 deviations/completion: saved item IDs use a dedicated browser-storage module with safe fallback for malformed or unavailable storage. Normal day-panel entries and each grouped raid boss have accessible save/unsave controls; saved grid entries are starred and sorted first on each day. "Saved only" bypasses the normal and raid sub-filters, while unsaving removes an item immediately from that view. Automated tests, type checking, build, and manual approval passed.

## M12: Highlight new events

- Goal: see at a glance what was added recently.
- Covers: FR-14
- Includes: `firstSeen` recorded by the refresh; a "New" marker for 3 days.
- Manual check:
  1. Nothing is marked new right after the first refresh with this code.
  2. Delete one item from `data/events.json` and refresh. It returns marked "New" (undo the data change afterwards with `git restore data`).
- Commit point: tag `m12-done`

## M13: Fix the Pokémon GO Hub source

- Goal: Hub events stop silently disappearing, without adding duplicates.
- Covers: FR-8, FR-9, NFR-3, NFR-9
- Includes: read multi-day date ranges; keep unexpired Hub items after they leave the feed; skip roundup posts; match reworded titles; warn when a source returns nothing.
- Manual check:
  1. Refresh. Hub reports its events, and an event on both sites appears once with two links.
  2. Refresh again with an older item missing from the feed. It is still there.
- Commit point: tag `m13-done`

## Status

| Milestone                             | Status   | Tag      | Notes                                                                                   |
| ------------------------------------- | -------- | -------- | --------------------------------------------------------------------------------------- |
| M0 Walking skeleton                   | Complete | m0-done  | Deployed via GitHub Pages Actions; workflow explicitly enables Pages                    |
| M1 Leek Duck to a plain list          | Complete | m1-done  | Dated Leek Duck list, raid bosses, refresh, fixtures, and hosted data                   |
| M2 Month calendar                     | Complete | m2-done  | Visual month grid, month switch, day expansion, and responsive layout                   |
| M3 Filters                            | Complete | m3-done  | Type filters, reset, derived controls, and whole-grid filtering                         |
| M4 Day detail                         | Complete | m4-done  | Three-item previews, responsive day detail, and filter-aware panel                      |
| M5 Refresh and reliability (local)    | Complete | m5-done  | Local server, daily refresh, failure handling, and status                               |
| M6 Hosted refresh                     | Complete | m6-done  | Hosted probe passed; workflow, phone instructions, and deployment dispatch added        |
| M7 Second source and merging          | Complete | m7-done  | Two isolated sources, RSS parsing, merge/deduplication, source links, failure isolation |
| M8 Categories and raid de-duplication | Complete | m8-done  | Category mapping, raid metadata and folding, FR-11 filter groups                        |
| M9 Raid lists by tier                 | Complete | m9-done  | Normal/Shadow tier grouping, compact raid grid entry, raid-page and rotation links      |
| M10 Raid sub-filters                  | Complete | m10-done | Raid tier, Normal/Shadow, kind controls, combined filtering, persistence, reset         |
| M11 Saved events                      | Complete | m11-done | Saved IDs persist per device, saved items are marked and listed first, and Saved only bypasses other filters |
| M12 New event highlights              | Planned  | m12-done |                                                                                         |
| M13 Pokémon GO Hub fix                | Planned  | m13-done |                                                                                         |
