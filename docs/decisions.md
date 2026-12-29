# Decisions log

One line per decision, with the reason and date.

- 2026-12-16: Working name `pogo-calendar`, size Medium. Reason: a few moving parts (sources, normalizing, UI), so each phase gets its own doc.
- 2026-12-16: Start local on the Mac, plan hosted version later. Reason: fastest path to an MVP. (Revised 2026-12-26: hello-world page is published from M0.)
- 2026-12-16: Pull from multiple sources and merge into one normalized list. Reason: no single source has everything.
- 2026-12-16: Refresh daily plus manual refresh. Reason: daily is plenty for event data.
- 2026-12-16: Cover the current and next month. Reason: the view stays useful near month-end.
- 2026-12-16: Day detail view (zoom or sidebar) for crowded days. Reason: the grid can't fit every item on busy days.
- 2026-12-16: Firefox added to the supported browsers (Safari, Chrome, Firefox). Reason: the user browses with Firefox.
- 2026-12-16: Multi-day events show on every day they run, including days in a following month. Reason: needed to see everything at a glance.
- 2026-12-16: Past days stay visible with their events. Reason: easier scanning of the full month, no extra cost.
- 2026-12-16: Multiple sources and de-duplication are Should, right after the MVP. Reason: get one source working end to end first.
- 2026-12-21: Architecture option A (scheduled data job plus static page) over a full server-and-database app and a Python fetcher. Reason: requirements are about reading stored data refreshed once a day.
- 2026-12-21: TypeScript on Node 26 LTS, installed natively on the M5 Mac (arm64). Reason: user's comfort with Node, type checks help when merging messy data.
- 2026-12-21: Custom CSS-grid calendar, no calendar library. Reason: specific needs (multi-day expansion, type filters, phone layout), avoids fighting a library.
- 2026-12-21: Day detail resolved as a sidebar on desktop and a slide-up panel on phone.
- 2026-12-21: Local-time events are stored without a time zone (`timeKind: local`) and shown as written. Fixed-moment events convert to Eastern.
- 2026-12-21: Local scheduling through launchd, with a refresh on startup if data is over 24 hours old. Reason: a laptop can be asleep at the scheduled time.
- 2026-12-26: Hosting on GitHub Pages with a public repository. Reason: free, and one account covers hosting plus the scheduled job (GitHub Actions).
- 2026-12-26: First deploy included in M0. Reason: hosting problems show up early while they're cheap to fix.
- 2026-12-26: Hosted refresh (M6) comes before the second source (M7). Reason: phone access is the end goal.
- 2026-12-26: Hosted manual refresh is the GitHub "run workflow" trigger. Reason: simplest option with no server.
- 2026-12-26: Prettier for formatting and `tsc --noEmit` for type checking, set up in M0. Reason: lightweight hygiene that also helps AI coding agents.
- 2026-12-27: The M0 deployment workflow explicitly enables Pages with `actions/configure-pages@v5`. Reason: GitHub Pages may not be readable by the configure action immediately after repository setup; explicit enablement made the deployment reliable.
- 2026-12-27: M1 uses Cheerio to parse Leek Duck's events listing and raid-bosses page, with saved fixtures and structured event schedule JSON inspected for extraction. Reason: the listing and raid-boss pages are accessible and provide the needed titles, dates/types/links, while a separate detail fetch for every card is avoided.
- 2026-12-27: M1 uses `@js-temporal/polyfill` rather than relying on a built-in Node Temporal implementation. Reason: provide consistent date/time behavior across the supported local and CI runtimes.
- 2026-12-27: M2 uses a fixed six-week plain CSS-grid month view and a separate day-expansion module. Reason: it provides stable calendar geometry and testable fixed/local date behavior without a calendar library.
- 2026-12-27: M2 crowded cells scroll internally, with day-detail and "+N more" behavior deferred to M4. Reason: keep M2 limited to grid/month behavior while avoiding an incomplete or premature detail-panel implementation.
- 2026-12-27: M3 keeps filter state and item filtering in a separate `web/src/filters.ts` module, while controls are derived from types present in loaded data. Reason: filter behavior can be tested independently and the UI stays consistent with the available data.
- 2026-12-28: M4 limits each calendar cell preview to three items and opens the full filtered day list in one responsive detail panel. Reason: keep dense cells readable while retaining access to every item.
- 2026-12-28: M5's local Refresh action bypasses the source cache, while startup and launchd refreshes use the daily cache; each Leek Duck page request times out after 12 seconds. Reason: manual refresh must attempt the source and expose offline failures while keeping the two-page run under the 30-second target.
- 2026-12-28: The local Refresh control is excluded from the static hosted page, and launchd runs at 6:00 AM with `RunAtLoad`. Reason: keep the hosted site read-only until M6 and recover from a missed schedule when the Mac wakes or the agent loads.
- 2026-12-28: M6 uses a daily scheduled GitHub Actions refresh with manual `workflow_dispatch`, commits changed `data/`, and explicitly dispatches the Pages deploy workflow. Reason: GitHub Actions can refresh and publish without a server, while pushes made with `GITHUB_TOKEN` do not trigger a second workflow.
- 2026-12-28: M6 uses daily data commits as the simplest 60-day repository-activity safeguard for the public repo. Reason: GitHub documents that scheduled workflows may be disabled after 60 days without repository activity, and the commit keeps the repo active; GitHub does not explicitly guarantee the activity classification of `GITHUB_TOKEN` commits.
- 2026-12-28: M7 adds Pokémon GO Hub as the second source through its RSS feed. Reason: the feed provides timely event posts and a stable machine-readable format, while normal crawling is permitted by robots.txt except `/wp-admin/`; no dedicated terms page was found.
- 2026-12-28: M7 merges only items with equal normalized titles, overlapping date ranges, and matching `timeKind`. Reason: this conservatively identifies the same event without merging near-duplicates or unrelated events on the same date.
